import nodemailer from "nodemailer";

export function isSmtpConfigured(): boolean {
    return Boolean(
        process.env.SMTP_HOST?.trim() &&
        process.env.SMTP_USER?.trim() && 
        process.env.SMTP_PASS?.trim(), 
    );
}

export async function  sendPassResetEmail(
    toEmail: string, 
    resetUrl: string, 
): Promise<void> {
    if (!isSmtpConfigured()) return; 
    
    const port = Number(process.env.SMTP_PORT ?? 465); 
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST!.trim(),
        port, 
        secure: port === 465, 
        auth: {
            user: process.env.SMTP_USER!.trim(), 
            pass: process.env.SMTP_PASS!.trim(),
        },
    });
    
    const fromAddress =
    process.env.SMTP_FROM?.trim() ||
    `"SENTINEL Travel Safety" <${process.env.SMTP_USER!.trim()}>`;

  await transporter.sendMail({
    from: fromAddress,
    to: toEmail,
    subject: "Reset your SENTINEL password",
    text: [
      "You requested a password reset for your SENTINEL account.",
      "",
      `Reset link (valid for 30 minutes): ${resetUrl}`,
      "",
      "If you did not request this, you can safely ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #0f172a;">
        <h2 style="color: #0f766e;">SENTINEL Password Reset</h2>
        <p>We received a request to reset your password. This link expires in <strong>30 minutes</strong> and can only be used once:</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}"
             style="background:#0f766e;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b;">
          Or copy and paste this link into your browser:<br/>
          <a href="${resetUrl}">${resetUrl}</a>
        </p>
        <p style="font-size: 12px; color: #64748b;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

    
