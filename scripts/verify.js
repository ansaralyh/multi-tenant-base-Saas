const { inviteUser } = require('../services/tenantService');
const { query, pool } = require('../config/db');

const verify = async () => {
    const testEmail = `test_${Date.now()}@example.com`;
    const testTenant = `Tenant_${Date.now()}`;

    console.log(`🧪 Starting Verification for ${testTenant}...`);

    try {
        // 1. Trigger Invite Logic
        const user = await inviteUser(testEmail, testTenant);
        console.log('✅ inviteUser returned success');

        // 2. Verify Tenant exists in public table
        const tenantRes = await query('SELECT * FROM tenants WHERE name = $1', [testTenant]);
        if (tenantRes.rows.length === 0) throw new Error('Tenant not found in public table');
        const tenant = tenantRes.rows[0];
        console.log(`✅ Tenant found in DB: ${tenant.name} -> Schema: ${tenant.schema_name}`);

        // 3. Verify User exists in Tenant Schema
        const schemaName = tenant.schema_name;
        const userRes = await query(`SELECT * FROM ${schemaName}.users WHERE email = $1`, [testEmail]);
        if (userRes.rows.length === 0) throw new Error('User not found in tenant schema');
        console.log(`✅ User found in tenant schema: ${userRes.rows[0].email} (Role: ${userRes.rows[0].role})`);

        console.log('🎉 VERIFICATION SUCCESSFUL');
    } catch (err) {
        console.error('❌ VERIFICATION FAILED:', err);
    } finally {
        pool.end();
    }
};

verify();
