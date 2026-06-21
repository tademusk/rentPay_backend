// models/Floor.js

const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Floor = sequelize.define(
    "Floor",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      property_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      label: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
    },
    {
      tableName: "floors",
      underscored: true,
      timestamps: true,
    }
  );
Floor.associate = (
  models
) => {
  Floor.belongsTo(
    models.Property,
    {
      foreignKey:
        "property_id",
      as: "property",
    }
  );

  Floor.hasMany(
    models.Unit,
    {
      foreignKey:
        "floor_id",
      as: "units",
    }
  );
};
  return Floor;
};