// models/Property.js

const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Property = sequelize.define(
    "Property",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      address: {
        type: DataTypes.TEXT,
        allowNull: false,
      },

      type: {
        type: DataTypes.ENUM(
          "residential",
          "commercial",
          "mixed_use"
        ),
        allowNull: false,
      },

      is_multi_unit: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      cover_photo: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM(
          "active",
          "inactive"
        ),
        defaultValue: "active",
      },
    },
    {
      tableName: "properties",
      underscored: true,
      timestamps: true,
    }
  );
Property.associate = (
  models
) => {
  Property.belongsTo(
    models.User,
    {
      foreignKey:
        "user_id",
      as: "owner",
    }
  );

  Property.hasMany(
    models.Floor,
    {
      foreignKey:
        "property_id",
      as: "floors",
    }
  );
};
  return Property;
};