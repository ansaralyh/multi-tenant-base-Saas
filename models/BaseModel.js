const { DataTypes } = require('sequelize');

/**
 * Base Model
 * Provides common fields and configuration for all models
 * Includes createdAt and updatedAt timestamps
 */
class BaseModel {
    /**
     * Get base model attributes (id, createdAt, updatedAt)
     * @returns {Object} Sequelize model attributes
     */
    static getBaseAttributes() {
        return {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
                field: 'created_at'
            },
            updated_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
                field: 'updated_at'
            }
        };
    }

    /**
     * Get base model options
     * @param {Object} overrides - Options to override defaults
     * @returns {Object} Sequelize model options
     */
    static getBaseOptions(overrides = {}) {
        return {
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            underscored: true,
            ...overrides
        };
    }
}

module.exports = BaseModel;
