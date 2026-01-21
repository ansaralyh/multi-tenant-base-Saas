const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

// Base Sequelize instance for public schema (tenants table)
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        define: {
            timestamps: true,
            underscored: false,
            freezeTableName: true
        }
    }
);

/**
 * Get a Sequelize instance for a specific tenant schema
 * @param {string} schemaName - The tenant schema name
 * @returns {Sequelize} Sequelize instance configured for the tenant schema
 */
const getTenantSequelize = (schemaName) => {
    return new Sequelize(
        process.env.DB_NAME,
        process.env.DB_USER,
        process.env.DB_PASSWORD,
        {
            host: process.env.DB_HOST,
            port: process.env.DB_PORT,
            dialect: 'postgres',
            logging: false,
            schema: schemaName,
            pool: {
                max: 5,
                min: 0,
                acquire: 30000,
                idle: 10000
            },
            define: {
                timestamps: true,
                underscored: false,
                freezeTableName: true
            }
        }
    );
};

module.exports = {
    sequelize,
    getTenantSequelize
};
