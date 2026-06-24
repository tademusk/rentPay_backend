const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Lease = sequelize.define(
    "Lease",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue:
          DataTypes.UUIDV4,
        primaryKey: true,
      },

      unit_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      tenant_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      document_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      start_date: {
        type:
          DataTypes.DATEONLY,
        allowNull: false,
      },

      end_date: {
        type:
          DataTypes.DATEONLY,
        allowNull: false,
      },

      rent_amount: {
        type:
          DataTypes.DECIMAL(
            12,
            2
          ),
        allowNull: false,
      },

      rent_type: {
        type: DataTypes.ENUM(
          "monthly",
          "quarterly",
          "semiannual",
          "yearly"
        ),
      },

      payment_code:
        DataTypes.STRING,

      status: {
        type: DataTypes.ENUM(
          "active",
          "completed",
          "terminated",
          "renewaled"
        ),
        defaultValue:
          "active",
      },
      old_lease_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: "leases",
      underscored: true,
      timestamps: true,
    }
  );

  Lease.associate = (
    models
  ) => {
    Lease.belongsTo(
      models.Unit,
      {
        foreignKey:
          "unit_id",
        as: "unit",
      }
    );
    Lease.belongsTo(models.Lease, {
      foreignKey: "old_lease_id",
      as: "oldLease",
    });

    Lease.hasMany(models.Lease, {
      foreignKey: "old_lease_id",
      as: "renewals",
    });

    Lease.belongsTo(
      models.Tenant,
      {
        foreignKey:
          "tenant_id",
        as: "tenant",
      }
    );

    Lease.belongsTo(
      models.Document,
      {
        foreignKey:
          "document_id",
        as: "document",
      }
    );

    // Lease.hasMany(
    //   models.LeaseTerm,
    //   {
    //     foreignKey:
    //       "lease_id",
    //     as: "terms",
    //   }
    // );
  };

  return Lease;
};