const { Tenant, createUserModel } = require('../models');
const { sequelize } = require('../config/sequelize');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a new tenant with its own schema
 * @param {string} name - Tenant name
 * @returns {Promise<Object>} Created tenant
 */
const createTenant = async (name) => {
    const schemaName = `tenant_${uuidv4().replace(/-/g, '_')}`;
    const transaction = await sequelize.transaction();

    try {
        // 1. Create entry in public.tenants
        const tenant = await Tenant.create(
            {
                name,
                schema_name: schemaName
            },
            { transaction }
        );

        // 2. Create Schema using raw query (Sequelize doesn't support CREATE SCHEMA directly)
        await sequelize.query(`CREATE SCHEMA IF NOT EXISTS ${schemaName}`, {
            transaction
        });

        // 3. Create User table in the tenant schema (using raw SQL for schema-specific table)
        // Note: Sequelize sync doesn't work well with custom schemas, so we use raw SQL
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS ${schemaName}.users (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255),
                role VARCHAR(50) DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
            )
        `, { transaction });

        await transaction.commit();
        console.log(`✅ Tenant ${name} created with schema ${schemaName}`);
        
        return tenant.toJSON();
    } catch (err) {
        await transaction.rollback();
        console.error('❌ Error creating tenant:', err);
        throw err;
    }
};

/**
 * Invite a user to a tenant
 * Creates tenant if it doesn't exist
 * @param {string} email - User email
 * @param {string} tenantName - Tenant name
 * @returns {Promise<Object>} Created user
 */
const inviteUser = async (email, tenantName) => {
    // Find or create tenant
    let tenant = await Tenant.findOne({
        where: { name: tenantName }
    });

    if (!tenant) {
        console.log(`Tenant ${tenantName} not found, creating new...`);
        await createTenant(tenantName);
        // Fetch the newly created tenant
        tenant = await Tenant.findOne({
            where: { name: tenantName }
        });
    }

    const schemaName = tenant.schema_name;
    
    try {
        // Ensure the User table exists in the tenant schema (using raw SQL for schema-specific table)
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS ${schemaName}.users (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255),
                role VARCHAR(50) DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
            )
        `);

        // Get User model for this tenant schema
        const User = createUserModel(schemaName);

        // Create user in tenant schema
        const user = await User.create({
            email,
            role: 'admin' // First user is admin
        });

        console.log(`✅ User ${email} invited to ${tenantName} (${schemaName})`);
        return user.toJSON();
    } catch (err) {
        console.error(`❌ Error inviting user to ${schemaName}:`, err);
        throw err;
    }
};

/**
 * Get all tenants
 * @returns {Promise<Array>} List of all tenants
 */
const getAllTenants = async () => {
    const tenants = await Tenant.findAll({
        order: [['created_at', 'DESC']]
    });

    return tenants.map(tenant => tenant.toJSON());
};

module.exports = {
    createTenant,
    inviteUser,
    getAllTenants
};
