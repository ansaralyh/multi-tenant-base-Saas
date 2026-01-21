const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');
const BaseModel = require('./BaseModel');

/**
 * Tenant Model
 * Represents a tenant organization in the public schema
 */
const Tenant = sequelize.define('Tenant', {
    ...BaseModel.getBaseAttributes(),
    name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: true,
            len: [1, 255]
        }
    },
    schema_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true
    }
}, BaseModel.getBaseOptions({
    tableName: 'tenants'
}));

module.exports = Tenant;
