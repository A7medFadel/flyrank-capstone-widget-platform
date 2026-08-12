const db = require("../config/database");

function createTenant(name) {
    const result = db
        .prepare(`
      INSERT INTO tenants (name)
      VALUES (?)
    `)
        .run(name);

    return result.lastInsertRowid;
}

function createUser(tenantId, email, passwordHash) {
    const result = db
        .prepare(`
      INSERT INTO users (tenant_id, email, password_hash)
      VALUES (?, ?, ?)
    `)
        .run(tenantId, email, passwordHash);

    return result.lastInsertRowid;
}

function findUserByEmail(email) {
    return db
        .prepare(`
      SELECT *
      FROM users
      WHERE email = ?
    `)
        .get(email);
}

module.exports = {
    createTenant,
    createUser,
    findUserByEmail,
};