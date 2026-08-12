const db = require("./database");

const bcrypt = require("bcryptjs");

const email = "demo@flyrank.com";
const password = "Demo123456!";

console.log("Seeding demo data...");

// Make sure migrations have already run
const tenant = db
  .prepare(
    `
    INSERT INTO tenants (name)
    VALUES (?)
    ON CONFLICT DO NOTHING
  `
  )
  .run("Demo Tenant");

// Get tenant
const tenantRow = db
  .prepare(
    `
    SELECT id
    FROM tenants
    WHERE name = ?
  `
  )
  .get("Demo Tenant");

const passwordHash = bcrypt.hashSync(password, 10);

// Create demo user if it doesn't exist
db.prepare(
  `
  INSERT INTO users (
    tenant_id,
    email,
    password_hash
  )
  VALUES (?, ?, ?)
  ON CONFLICT(email) DO NOTHING
`
).run(
  tenantRow.id,
  email,
  passwordHash
);

// Check if demo widget exists
const existingWidget = db
  .prepare(
    `
    SELECT id
    FROM widgets
    WHERE public_id = ?
  `
  )
  .get("demo-widget-001");

if (!existingWidget) {
  db.prepare(
    `
    INSERT INTO widgets (
      tenant_id,
      public_id,
      type,
      title,
      description,
      form_fields,
      button_text,
      display_options
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `
  ).run(
    tenantRow.id,
    "demo-widget-001",
    "contact",
    "Contact Us",
    "Send us a message",
    JSON.stringify([
      {
        name: "name",
        type: "text",
        required: true,
      },
      {
        name: "email",
        type: "email",
        required: true,
      },
      {
        name: "message",
        type: "text",
        required: true,
      },
    ]),
    "Submit",
    JSON.stringify({})
  );
}

console.log("Demo seed completed.");
console.log("");
console.log("Demo login:");
console.log(`Email: ${email}`);
console.log(`Password: ${password}`);
console.log("Widget: demo-widget-001");