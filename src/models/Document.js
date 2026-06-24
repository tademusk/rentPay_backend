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
          media_type: {
          type:
            DataTypes.ENUM(
              "photo",
              "pdf"
            ),
        },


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
    
  return Document;
};