const { query, pool } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

const createTenant = async (name) => {
    const schemaName = `tenant_${uuidv4().replace(/-/g, '_')}`;

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Create entry in public.tenants
        const res = await client.query(
            'INSERT INTO tenants (name, schema_name) VALUES ($1, $2) RETURNING *',
            [name, schemaName]
        );
        const tenant = res.rows[0];

        // 2. Create Schema
        await client.query(`CREATE SCHEMA IF NOT EXISTS ${schemaName}`);

        // 3. Create Tables in new Schema (e.g. users)
        await client.query(`
      CREATE TABLE IF NOT EXISTS ${schemaName}.users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255), -- invited users might set this later
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

        await client.query('COMMIT');
        console.log(`✅ Tenant ${name} created with schema ${schemaName}`);
        return tenant;
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('❌ Error creating tenant:', err);
        throw err;
    } finally {
        client.release();
    }
};

const inviteUser = async (email, tenantName) => {
    // Simple logic: If tenant exists, add user. If not, create tenant first.
    // In a real app, you might want to separate these steps.

    let tenantRes = await query('SELECT * FROM tenants WHERE name = $1', [tenantName]);
    let tenant = tenantRes.rows[0];

    if (!tenant) {
        console.log(`Tenant ${tenantName} not found, creating new...`);
        tenant = await createTenant(tenantName);
    }

    const schemaName = tenant.schema_name;

    try {
        const res = await query(
            `INSERT INTO ${schemaName}.users (email, role) VALUES ($1, $2) RETURNING *`,
            [email, 'admin'] // First user is admin
        );
        console.log(`✅ User ${email} invited to ${tenantName} (${schemaName})`);
        return res.rows[0];
    } catch (err) {
        console.error(`❌ Error inviting user to ${schemaName}:`, err);
        throw err;
    }
};

const getAllTenants = async () => {
    const res = await query('SELECT * FROM tenants ORDER BY created_at DESC');
    return res.rows;
};

module.exports = {
    createTenant,
    inviteUser,
    getAllTenants
};
