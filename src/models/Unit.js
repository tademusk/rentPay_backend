// models/Unit.js

const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Unit = sequelize.define(
    "Unit",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      floor_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      unit_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      unit_type: {
        type: DataTypes.ENUM(
          "apartment",
          "studio",
          "office",
          "shop",
          "penthouse",
          "storage",
           "event_hall",
          "other"
        ),
        allowNull: false,
      },

      size: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        comment: "Square meters",
      },

      monthly_rent: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },

      is_vacant: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },

      is_available: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },

      is_archived: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      tableName: "units",
      underscored: true,
      timestamps: true,
    }
  );
Unit.associate = (
  models
) => {
  Unit.belongsTo(
    models.Floor,
    {
      foreignKey:
        "floor_id",
      as: "floor",
    }
  );

  Unit.hasMany(
    models.Tenant,
    {
      foreignKey:
        "unit_id",
      as: "tenants",
    }
  );
};
  return Unit;
};