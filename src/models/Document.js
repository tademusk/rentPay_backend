const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Document =
    sequelize.define(
      "Document",
      {
        id: {
          type:
            DataTypes.UUID,
          defaultValue:
            DataTypes.UUIDV4,
          primaryKey: true,
        },

        tenant_id:{
            type:DataTypes.UUID,
            allowNull:true
        },
          

        lease_id:{
            type:DataTypes.UUID,
            allowNull:true
        },

        type: {
          type:
            DataTypes.ENUM(
              "id_card",
              "lease_agreement"
            ),
        },

        media_type: {
          type:
            DataTypes.ENUM(
              "photo",
              "pdf"
            ),
        },

        name:
          DataTypes.STRING,

        file_url:
          DataTypes.TEXT,

        status: {
          type:
            DataTypes.ENUM(
              "active",
              "archived"
            ),
          defaultValue:
            "active",
        },
      },
      {
        tableName:
          "documents",
        underscored: true,
        timestamps: true,
      }
    );

  Document.associate = (
    models
  ) => {
    Document.belongsTo(
      models.Tenant,
      {
        foreignKey:
          "tenant_id",
        as: "tenant",
      }
    );

    Document.belongsTo(
      models.Lease,
      {
        foreignKey:
          "lease_id",
        as: "lease",
      }
    );
  };

  return Document;
};