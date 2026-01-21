const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');
const BaseModel = require('./BaseModel');

/**
 * Admin Model
 * Represents an admin user in the public schema
 */
const Admin = sequelize.define('Admin', {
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
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
            len: [0, 255]
        }
    },
    role: {
        type: DataTypes.STRING(50),
        defaultValue: 'admin',
        validate: {
            isIn: [['super_admin', 'admin']]
        }
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    }
}, BaseModel.getBaseOptions({
    tableName: 'admins'
}));

module.exports = Admin;
