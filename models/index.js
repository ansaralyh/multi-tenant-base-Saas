/**
 * Models Index
 * Central export point for all database models
 */

const BaseModel = require('./BaseModel');
const Tenant = require('./Tenant');
const Admin = require('./Admin');
const createUserModel = require('./User');

// Initialize models
const initializeModels = async () => {
    try {
        // Test connection
        await Tenant.sequelize.authenticate();
        console.log('✅ Database connection established successfully.');
        
        // Sync models (only in development)
        if (process.env.NODE_ENV === 'development') {
            await Tenant.sync({ alter: false }); // Set to true if you want to auto-alter tables
            await Admin.sync({ alter: false }); // Set to true if you want to auto-alter tables
        }
    } catch (error) {
        console.error('❌ Unable to connect to the database:', error);
        throw error;
    }
};

module.exports = {
    BaseModel,
    Tenant,
    Admin,
    createUserModel,
    initializeModels
};
