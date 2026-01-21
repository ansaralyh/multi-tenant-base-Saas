const { DataTypes } = require('sequelize');
const { getTenantSequelize } = require('../config/sequelize');
const BaseModel = require('./BaseModel');

// Cache for User models per schema to avoid recreating them
const userModelCache = new Map();

/**
 * User Model Factory
 * Creates a User model for a specific tenant schema
 * @param {string} schemaName - The tenant schema name
 * @returns {Model} Sequelize User model for the tenant schema
 */
const createUserModel = (schemaName) => {
    // Return cached model if it exists
    if (userModelCache.has(schemaName)) {
        return userModelCache.get(schemaName);
    }

    const sequelize = getTenantSequelize(schemaName);
    
    const User = sequelize.define('User', {
        ...BaseModel.getBaseAttributes(),
        email: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
                notEmpty: true,
                len: [1, 255]
            }
        },
        password: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        role: {
            type: DataTypes.STRING(50),
            defaultValue: 'user',
            validate: {
                isIn: [['admin', 'user']]
            }
        }
    }, BaseModel.getBaseOptions({
        tableName: 'users',
        schema: schemaName
    }));

    // Cache the model
    userModelCache.set(schemaName, User);

    return User;
};

module.exports = createUserModel;
