// models/User.js

const { DataTypes } = require("sequelize");


module.exports = (sequelize) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.UUID,
       defaultValue:DataTypes.UUIDV4,
        primaryKey: true,
      },

      full_name_or_company: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },

      phone: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
      },

      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      role: {
        type: DataTypes.ENUM(
          "superadmin",
          "admin",
          "owner"
        ),
        defaultValue: "owner",
      },

      subscription_type: {
        type: DataTypes.ENUM(
          "monthly",
          "quarterly",
          "yearly",
          "lifetime"
        ),
        allowNull: true,
      },

      subscription_start_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      subscription_end_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM(
          "pending",
          "active",
          "blocked"
        ),
        defaultValue: "pending",
      },

      last_login_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "users",
      underscored: true,
      timestamps: true,
    }
  );

  return User;
};