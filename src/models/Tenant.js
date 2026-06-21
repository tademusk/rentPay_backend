// models/Tenant.js

const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Tenant = sequelize.define(
    "Tenant",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      profile: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      phone: {
        type: DataTypes.STRING(30),
        allowNull: false,
      },

      email: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      telegram_username: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      id_card: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      is_pdf_idcard_type:{
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue:true
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      added_by: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      added_date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },

      is_deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },

      deleted_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "tenants",
      underscored: true,
      timestamps: true,
    }
  );
Tenant.associate = (
  models
) => {
    Tenant.hasMany(models.Unit, {
    foreignKey: "current_tenant_id",
    as: "units",
  });

  Tenant.belongsTo(
    models.User,
    {
      foreignKey:
        "added_by",
      as: "creator",
    }
  );
};
  return Tenant;
};