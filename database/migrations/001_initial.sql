CREATE TABLE IF NOT EXISTS tenants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (tenant_id)
        REFERENCES tenants(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS widgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    public_id TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    form_fields TEXT NOT NULL,
    button_text TEXT NOT NULL DEFAULT 'Submit',
    display_options TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (tenant_id)
        REFERENCES tenants(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL,
    widget_id INTEGER NOT NULL,
    data TEXT NOT NULL,
    ip_address TEXT,
    country TEXT,
    city TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (tenant_id)
        REFERENCES tenants(id)
        ON DELETE CASCADE,

    FOREIGN KEY (widget_id)
        REFERENCES widgets(id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_users_tenant_id
ON users(tenant_id);

CREATE INDEX IF NOT EXISTS idx_widgets_tenant_id
ON widgets(tenant_id);

CREATE INDEX IF NOT EXISTS idx_submissions_tenant_id
ON submissions(tenant_id);

CREATE INDEX IF NOT EXISTS idx_submissions_widget_id
ON submissions(widget_id);

CREATE INDEX IF NOT EXISTS idx_submissions_created_at
ON submissions(created_at);