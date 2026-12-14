-- ============================================================================
--  SENTINEL — PostgreSQL schema (Week #5 schema + Week #6 auth + Verifiable v2)
--  Group: Bluish Pinkies Coco Puff
--  Run:   psql -U postgres -d sentinel -f db/schema.sql
-- ============================================================================

DROP VIEW IF EXISTS v_active_destination_advisories;
DROP VIEW IF EXISTS v_whitelisted_destinations;
DROP VIEW IF EXISTS v_user_profiles;

DROP TABLE IF EXISTS PasswordResetToken;
DROP TABLE IF EXISTS RequiredDocument;
DROP TABLE IF EXISTS AdvisorySource;
DROP TABLE IF EXISTS Watchlist;
DROP TABLE IF EXISTS EmergencyContact;
DROP TABLE IF EXISTS SafetyAlert;
DROP TABLE IF EXISTS Destination;
DROP TABLE IF EXISTS Users;

-- 1. Users ------------------------------------------------------------------
CREATE TABLE Users (
    user_id       SERIAL        PRIMARY KEY,
    email         VARCHAR(254)  NOT NULL UNIQUE,
    username      VARCHAR(50)   NOT NULL UNIQUE,
    first_name    VARCHAR(100)  NOT NULL,
    last_name     VARCHAR(100)  NOT NULL DEFAULT '',
    user_role     VARCHAR(20)   NOT NULL CHECK (user_role IN ('TRAVELER', 'ADMINISTRATOR')),
    -- Week #6 refinement: credential attribute required by UC-5 Login
    password_hash VARCHAR(255)  NOT NULL
);
CREATE UNIQUE INDEX idx_users_email_lower ON Users (LOWER(email));

-- 2. Destination ------------------------------------------------------------
CREATE TABLE Destination (
    country_id        SERIAL       PRIMARY KEY,
    country_name      VARCHAR(100) NOT NULL,
    iso_alpha_3_code  CHAR(3)      NOT NULL UNIQUE,
    is_whitelisted    BOOLEAN      NOT NULL DEFAULT FALSE,
    risk_category     VARCHAR(10)  NOT NULL CHECK (risk_category IN ('LOW', 'ELEVATED', 'CRITICAL')),
    risk_level        SMALLINT     NOT NULL DEFAULT 1 CHECK (risk_level BETWEEN 1 AND 4),
    risk_rationale    TEXT,
    metric_sources    JSONB        NOT NULL DEFAULT '[]'::jsonb,
    last_evaluated_at TIMESTAMPTZ,
    general_info      TEXT
);

-- 3. SafetyAlert ------------------------------------------------------------
CREATE TABLE SafetyAlert (
    alert_id               SERIAL       PRIMARY KEY,
    destination_country_id INT          NOT NULL REFERENCES Destination(country_id) ON DELETE CASCADE,
    risk_level             SMALLINT     NOT NULL CHECK (risk_level BETWEEN 1 AND 4),
    title                  VARCHAR(200) NOT NULL,
    detail                 TEXT         NOT NULL,
    is_active              BOOLEAN      NOT NULL DEFAULT TRUE,
    source_name            VARCHAR(150),
    source_url             VARCHAR(500),
    published_at           TIMESTAMPTZ,
    verified_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_by             INT          REFERENCES Users(user_id) ON DELETE SET NULL
);

-- 4. EmergencyContact -------------------------------------------------------
CREATE TABLE EmergencyContact (
    contact_id             SERIAL       PRIMARY KEY,
    destination_country_id INT          NOT NULL REFERENCES Destination(country_id) ON DELETE CASCADE,
    mission_name           VARCHAR(200) NOT NULL,
    address                TEXT,
    hotline                VARCHAR(80)  NOT NULL,
    local_emergency        VARCHAR(150),
    email                  VARCHAR(254),
    source_url             VARCHAR(500),
    verified_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 5. Watchlist (association User ↔ Destination) -----------------------------
CREATE TABLE Watchlist (
    watchlist_id           SERIAL      PRIMARY KEY,
    user_id                INT         NOT NULL REFERENCES Users(user_id) ON DELETE CASCADE,
    destination_country_id INT         NOT NULL REFERENCES Destination(country_id) ON DELETE CASCADE,
    reminder_note          VARCHAR(255),
    saved_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_watchlist_user_destination UNIQUE (user_id, destination_country_id)
);

-- 6. AdvisorySource (clickable verification sources: AUTOMATED / ADMIN) -----
CREATE TABLE AdvisorySource (
    source_id              SERIAL       PRIMARY KEY,
    destination_country_id INT          NOT NULL REFERENCES Destination(country_id) ON DELETE CASCADE,
    source_name            VARCHAR(150) NOT NULL,
    source_url             VARCHAR(500) NOT NULL,
    source_origin          VARCHAR(20)  NOT NULL CHECK (source_origin IN ('AUTOMATED', 'ADMIN')),
    scope                  VARCHAR(30)  NOT NULL DEFAULT 'GENERAL' CHECK (scope IN ('RISK_LEVEL', 'BULLETIN', 'CONSULAR', 'DOCUMENTS', 'GENERAL')),
    summary                TEXT,
    http_status            SMALLINT,
    published_at           TIMESTAMPTZ,
    verified_at            TIMESTAMPTZ,
    updated_at             TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 7. RequiredDocument (verifiable WNI entry requirements) -------------------
CREATE TABLE RequiredDocument (
    doc_id                 SERIAL       PRIMARY KEY,
    destination_country_id INT          NOT NULL REFERENCES Destination(country_id) ON DELETE CASCADE,
    doc_key                VARCHAR(80)  NOT NULL,
    label                  VARCHAR(200) NOT NULL,
    category               VARCHAR(40)  NOT NULL CHECK (category IN ('Identity', 'Visa & Permit', 'Health & Insurance', 'Diplomatic & Travel')),
    mandatory              BOOLEAN      NOT NULL DEFAULT TRUE,
    min_risk_level         SMALLINT     NOT NULL DEFAULT 1 CHECK (min_risk_level BETWEEN 1 AND 4),
    note                   TEXT,
    source_url             VARCHAR(500),
    verified_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_required_document_country_key UNIQUE (destination_country_id, doc_key)
);

-- 8. PasswordResetToken (hashed single-use password reset tokens) -----------
CREATE TABLE PasswordResetToken (
    token_id   SERIAL       PRIMARY KEY,
    token_hash VARCHAR(64)  NOT NULL UNIQUE,
    user_id    INT          NOT NULL REFERENCES Users(user_id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ  NOT NULL,
    used_at    TIMESTAMPTZ,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_password_reset_token_user ON PasswordResetToken (user_id);

-- View Security -- 

-- View 1: Safe User Profile (Hides password_hash from general queries)
CREATE VIEW v_user_profiles AS
SELECT
    user_id,
    email,
    username,
    first_name,
    last_name,
    user_role
FROM Users;

-- View 2: Traveler-Safe Whitelisted Destinations (UC-1 / UC-10)
-- Ensures unwhitelisted/draft countries are never exposed to regular travelers
CREATE VIEW v_whitelisted_destinations AS
SELECT
    country_id,
    country_name,
    iso_alpha_3_code,
    risk_category,
    risk_level,
    risk_rationale,
    last_evaluated_at,
    general_info
FROM Destination
WHERE is_whitelisted = TRUE;

-- View 3: Active Safety Advisories with Consular Contacts (UC-2 / UC-3)
-- Only exposes active alerts (is_active = TRUE) for whitelisted destinations
CREATE VIEW v_active_destination_advisories AS
SELECT
    d.country_id,
    d.country_name,
    d.iso_alpha_3_code,
    d.risk_category,
    d.risk_level        AS destination_risk_level,
    d.risk_rationale,
    sa.alert_id,
    sa.risk_level,
    sa.title            AS alert_title,
    sa.detail           AS alert_detail,
    sa.source_name      AS alert_source_name,
    sa.source_url       AS alert_source_url,
    sa.published_at     AS alert_published_at,
    sa.verified_at      AS alert_verified_at,
    ec.contact_id,
    ec.mission_name,
    ec.address          AS consular_address,
    ec.hotline,
    ec.local_emergency,
    ec.email            AS consular_email,
    ec.source_url       AS consular_source_url,
    ec.verified_at      AS consular_verified_at
FROM Destination d
LEFT JOIN SafetyAlert sa
       ON sa.destination_country_id = d.country_id AND sa.is_active = TRUE
LEFT JOIN EmergencyContact ec
       ON ec.destination_country_id = d.country_id
WHERE d.is_whitelisted = TRUE;

-- RBAC & Grant/Revoke -- 

-- Create roles idempotently so re-running the script won't fail
DO $$
BEGIN
    -- Role 1: Next.js backend application role (Least Privilege: CRUD only, no DDL)
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'sentinel_app') THEN
        CREATE ROLE sentinel_app WITH LOGIN PASSWORD 'SentinelApp_DbPass2026!';
    END IF;
    -- Role 2: Read-only traveler / public API role
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'sentinel_traveler_ro') THEN
        CREATE ROLE sentinel_traveler_ro NOLOGIN;
    END IF;
    -- Role 3: Consular administrator role
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'sentinel_admin') THEN
        CREATE ROLE sentinel_admin NOLOGIN;
    END IF;
END
$$;
-- Baseline lockdown: revoke default public access
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC;
-- Traveler read-only role (views only, no direct access to Users.password_hash)
GRANT SELECT ON v_whitelisted_destinations, v_active_destination_advisories TO sentinel_traveler_ro;
-- Next.js application role (CRUD only, no DROP/TRUNCATE)
GRANT SELECT ON v_user_profiles, v_whitelisted_destinations, v_active_destination_advisories TO sentinel_app;
GRANT SELECT, INSERT, UPDATE ON Users TO sentinel_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON Watchlist, Destination, SafetyAlert, EmergencyContact, AdvisorySource, RequiredDocument, PasswordResetToken TO sentinel_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO sentinel_app;
REVOKE DELETE, TRUNCATE ON Users FROM sentinel_app;
-- Administrator role
GRANT ALL PRIVILEGES ON Destination, SafetyAlert, EmergencyContact, AdvisorySource, RequiredDocument TO sentinel_admin;
GRANT SELECT ON v_user_profiles TO sentinel_admin;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO sentinel_admin;
