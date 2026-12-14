/**
 * SENTINEL — AuthService (UC-5 Login controller logic, server-only).
 *
 * Flow:  validate input → parameterized SQL on `Users` → User.fromRow()
 *        → user.verifyPassword() → return PublicUserProfile.
 */
import { createHash, randomBytes } from "node:crypto";
import { getPool } from "./db";
import { getDemoStore } from "./demo-store";
import {
  validatePasswordResetInput,
  validateRegistrationInput,
} from "./form-validators";
import { User, UserRole, type PublicUserProfile } from "./models";
import { isSmtpConfigured, sendPassResetEmail } from "./mailer";

export type LoginDataSource = "postgresql" | "demo-seed";

export type LoginResult =
  | { ok: true; user: PublicUserProfile; dataSource: LoginDataSource }
  | { ok: false; status: 400 | 401 | 503; error: string };

interface UserRow {
  user_id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  user_role: string;
  password_hash: string;
}

/**
 * Parameterized query — `$1` is bound by the pg driver, so user input is
 * NEVER concatenated into SQL (prevents SQL injection).
 */
export const FIND_USER_BY_EMAIL_SQL = `
  SELECT user_id, email, username, first_name, last_name, user_role, password_hash
  FROM   Users
  WHERE  LOWER(email) = LOWER($1)
  LIMIT  1;
`;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GENERIC_AUTH_ERROR = "Invalid email or password.";

export class AuthService {
  /** Main entry point used by POST /api/auth/login. */
  public static async login(rawEmail: unknown, rawPassword: unknown): Promise<LoginResult> {
    // 1. Input validation (server-side; never trust the client)
    const email = typeof rawEmail === "string" ? rawEmail.trim() : "";
    const password = typeof rawPassword === "string" ? rawPassword : "";

    if (!email || !password) {
      return { ok: false, status: 400, error: "Email and password are required." };
    }
    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
      return { ok: false, status: 400, error: "Please enter a valid email address." };
    }

    // 2. Look up the user row
    let row: UserRow | undefined;
    let dataSource: LoginDataSource;
    const pool = getPool();

    if (pool) {
      dataSource = "postgresql";
      try {
        const result = await pool.query<UserRow>(FIND_USER_BY_EMAIL_SQL, [email]);
        row = result.rows[0];
      } catch (err) {
        console.error("[AuthService] PostgreSQL query failed:", err);
        return { ok: false, status: 503, error: "Authentication service unavailable. Please try again later." };
      }
    } else {
      dataSource = "demo-seed";
      const store = getDemoStore();
      row = store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    }

    // 3. Verify credentials via the domain model (same generic error for
    //    unknown email and wrong password → prevents account enumeration)
    if (!row) return { ok: false, status: 401, error: GENERIC_AUTH_ERROR };

    const user = User.fromRow(row);
    if (!user.verifyPassword(password)) {
      return { ok: false, status: 401, error: GENERIC_AUTH_ERROR };
    }

    // 4. Success → only the safe public profile leaves the server
    return { ok: true, user: user.toPublicProfile(), dataSource };
  }

  /** Registers a new TRAVELER account (PostgreSQL or demo-seed). */
  public static async register(rawInput: {
    fullName?: unknown;
    username?: unknown;
    email?: unknown;
    password?: unknown;
    confirmPassword?: unknown;
  }): Promise<
    | { ok: true; user: PublicUserProfile; dataSource: LoginDataSource }
    | { ok: false; status: 400 | 409 | 503; error: string }
  > {
    const validation = validateRegistrationInput({
      fullName: typeof rawInput.fullName === "string" ? rawInput.fullName : "",
      username: typeof rawInput.username === "string" ? rawInput.username : "",
      email: typeof rawInput.email === "string" ? rawInput.email : "",
      password: typeof rawInput.password === "string" ? rawInput.password : "",
      confirmPassword:
        typeof rawInput.confirmPassword === "string"
          ? rawInput.confirmPassword
          : "",
    });

    if (!validation.valid) {
      const firstError =
        Object.values(validation.errors)[0] ?? "Invalid registration input.";
      return { ok: false, status: 400, error: firstError };
    }

    const { fullName, username, email, password } = validation.sanitized;
    const nameParts = fullName.split(" ");
    const firstName = nameParts[0] ?? fullName;
    const lastName = nameParts.slice(1).join(" ");
    const saltHex = randomBytes(16).toString("hex");
    const passwordHash = User.hashPassword(password, saltHex);

    const pool = getPool();
    if (pool) {
      try {
        const existing = await pool.query<{ user_id: number }>(
          `SELECT user_id FROM Users WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($2) LIMIT 1;`,
          [email, username],
        );
        if (existing.rows.length > 0) {
          return {
            ok: false,
            status: 409,
            error: "An account with that email or username already exists.",
          };
        }

        const inserted = await pool.query<UserRow>(
          `INSERT INTO Users (email, username, first_name, last_name, user_role, password_hash)
           VALUES ($1, $2, $3, $4, 'TRAVELER', $5)
           RETURNING user_id, email, username, first_name, last_name, user_role, password_hash;`,
          [email, username, firstName, lastName, passwordHash],
        );
        const user = User.fromRow(inserted.rows[0]);
        return {
          ok: true,
          user: user.toPublicProfile(),
          dataSource: "postgresql",
        };
      } catch (err) {
        console.error("[AuthService] Register PostgreSQL failed:", err);
        return {
          ok: false,
          status: 503,
          error: "Registration service unavailable. Please try again later.",
        };
      }
    }

    const store = getDemoStore();
    const duplicate = store.users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() ||
        u.username.toLowerCase() === username.toLowerCase(),
    );
    if (duplicate) {
      return {
        ok: false,
        status: 409,
        error: "An account with that email or username already exists.",
      };
    }

    const newRow = {
      user_id: store.nextUserId++,
      email,
      username,
      first_name: firstName,
      last_name: lastName,
      user_role: UserRole.TRAVELER,
      password_hash: passwordHash,
    };
    store.users.push(newRow);
    const user = User.fromRow(newRow);
    return { ok: true, user: user.toPublicProfile(), dataSource: "demo-seed" };
  }

  /** Hashes a raw password-reset token with SHA-256 before persistence/lookup. */
  public static hashResetToken(rawToken: string): string {
    return createHash("sha256").update(rawToken).digest("hex");
  }

  /**
   * Generates a single-use password reset token, stores its SHA-256 hash,
   * and returns an enumeration-safe 200 response.
   * When no SMTP is configured, includes `demoResetUrl` in local/demo mode.
   */
    public static async requestPasswordReset(
    rawEmail: unknown,
    requestOrigin?: string,
  ): Promise<
    | {
        ok: true;
        message: string;
        dataSource: LoginDataSource;
        demoResetUrl?: string;
      }
    | { ok: false; status: 400 | 503; error: string }
  > {
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
    if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
      return {
        ok: false,
        status: 400,
        error: "Please enter a valid email address.",
      };
    }

    const safeMessage =
      "If an account with that email exists, we've sent a password reset link.";
    const smtpConfigured = isSmtpConfigured();
    const allowDemoPreview =
      !smtpConfigured && process.env.NODE_ENV !== "production";

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = AuthService.hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    const relativeResetUrl = `/reset-password?token=${rawToken}`;
    const baseUrl = (
      process.env.APP_BASE_URL?.trim() ||
      requestOrigin ||
      "http://localhost:3000"
    ).replace(/\/$/, "");
    const absoluteResetUrl = `${baseUrl}${relativeResetUrl}`;

    const pool = getPool();
    if (pool) {
      try {
        const userRes = await pool.query<{ user_id: number }>(
          `SELECT user_id FROM Users WHERE LOWER(email) = LOWER($1) LIMIT 1;`,
          [email],
        );
        const userRow = userRes.rows[0];
        if (!userRow) {
          return { ok: true, message: safeMessage, dataSource: "postgresql" };
        }

        await pool.query(
          `DELETE FROM PasswordResetToken WHERE user_id = $1 AND used_at IS NULL;`,
          [userRow.user_id],
        );
        await pool.query(
          `INSERT INTO PasswordResetToken (token_hash, user_id, expires_at)
           VALUES ($1, $2, $3);`,
          [tokenHash, userRow.user_id, expiresAt.toISOString()],
        );

        if (smtpConfigured) {
          await sendPassResetEmail(email, absoluteResetUrl);
        }

        return {
          ok: true,
          message: safeMessage,
          dataSource: "postgresql",
          ...(allowDemoPreview ? { demoResetUrl: relativeResetUrl } : {}),
        };
      } catch (err) {
        console.error("[AuthService] requestPasswordReset PostgreSQL failed:", err);
        return {
          ok: false,
          status: 503,
          error: "Password reset service unavailable. Please try again later.",
        };
      }
    }

    const store = getDemoStore();
    const demoUser = store.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (!demoUser) {
      return { ok: true, message: safeMessage, dataSource: "demo-seed" };
    }

    store.passwordResetTokens.push({
      token_id: store.nextResetTokenId++,
      token_hash: tokenHash,
      user_id: demoUser.user_id,
      expires_at: expiresAt.toISOString(),
      used_at: null,
      created_at: new Date().toISOString(),
    });

    if (smtpConfigured) {
      try {
        await sendPassResetEmail(email, absoluteResetUrl);
      } catch (err) {
        console.error("[AuthService] requestPasswordReset SMTP failed:", err);
        return {
          ok: false,
          status: 503,
          error: "Password reset service unavailable. Please try again later.",
        };
      }
    }

    return {
      ok: true,
      message: safeMessage,
      dataSource: "demo-seed",
      ...(allowDemoPreview ? { demoResetUrl: relativeResetUrl } : {}),
    };
  }
  

  /**
   * Validates a password reset token (hash, expiry, unused) and updates the
   * user's password via User.hashPassword(), then marks the token used.
   */
  public static async resetPassword(rawInput: {
    token?: unknown;
    password?: unknown;
    confirmPassword?: unknown;
  }): Promise<
    | { ok: true; message: string; dataSource: LoginDataSource }
    | { ok: false; status: 400 | 503; error: string }
  > {
    const token = typeof rawInput.token === "string" ? rawInput.token.trim() : "";
    const password =
      typeof rawInput.password === "string" ? rawInput.password : "";
    const confirmPassword =
      typeof rawInput.confirmPassword === "string"
        ? rawInput.confirmPassword
        : password;

    if (!token) {
      return {
        ok: false,
        status: 400,
        error: "Password reset token is required.",
      };
    }

    const validation = validatePasswordResetInput(password, confirmPassword);
    if (!validation.valid) {
      const firstError =
        validation.errors.password ??
        validation.errors.confirmPassword ??
        "Invalid password.";
      return { ok: false, status: 400, error: firstError };
    }

    const tokenHash = AuthService.hashResetToken(token);
    const newPasswordHash = User.hashPassword(
      password,
      randomBytes(16).toString("hex"),
    );
    const invalidTokenError =
      "This password reset link is invalid or has expired. Please request a new one.";

    const pool = getPool();
    if (pool) {
      try {
        const tokenRes = await pool.query<{
          token_id: number;
          user_id: number;
          expires_at: string;
          used_at: string | null;
        }>(
          `SELECT token_id, user_id, expires_at, used_at
           FROM   PasswordResetToken
           WHERE  token_hash = $1
           LIMIT  1;`,
          [tokenHash],
        );
        const record = tokenRes.rows[0];
        if (
          !record ||
          record.used_at !== null ||
          new Date(record.expires_at).getTime() <= Date.now()
        ) {
          return { ok: false, status: 400, error: invalidTokenError };
        }

        await pool.query(
          `UPDATE Users SET password_hash = $1 WHERE user_id = $2;`,
          [newPasswordHash, record.user_id],
        );
        await pool.query(
          `UPDATE PasswordResetToken SET used_at = NOW() WHERE token_id = $1;`,
          [record.token_id],
        );

        return {
          ok: true,
          message:
            "Your password has been updated. You can now log in with your new password.",
          dataSource: "postgresql",
        };
      } catch (err) {
        console.error("[AuthService] resetPassword PostgreSQL failed:", err);
        return {
          ok: false,
          status: 503,
          error: "Password reset service unavailable. Please try again later.",
        };
      }
    }

    const store = getDemoStore();
    const record = store.passwordResetTokens.find(
      (t) => t.token_hash === tokenHash,
    );
    if (
      !record ||
      record.used_at !== null ||
      new Date(record.expires_at).getTime() <= Date.now()
    ) {
      return { ok: false, status: 400, error: invalidTokenError };
    }

    const demoUser = store.users.find((u) => u.user_id === record.user_id);
    if (!demoUser) {
      return { ok: false, status: 400, error: invalidTokenError };
    }

    demoUser.password_hash = newPasswordHash;
    record.used_at = new Date().toISOString();

    return {
      ok: true,
      message:
        "Your password has been updated. You can now log in with your new password.",
      dataSource: "demo-seed",
    };
  }
}
