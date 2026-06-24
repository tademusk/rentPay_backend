const {
  sequelize,
} = require(
  "../config/db"
);

const {
  DataTypes,
} = require(
  "sequelize"
);
const { hashValue } = require("../utlis/crypto");


const db = {};

db.User = require("./User")(
  sequelize,
  DataTypes
);

db.Property = require(
  "./Property"
)(
  sequelize,
  DataTypes
);

db.Floor = require("./Floor")(
  sequelize,
  DataTypes
);

db.Unit = require("./Unit")(
  sequelize,
  DataTypes
);

db.Tenant = require(
  "./Tenant"
)(
  sequelize,
  DataTypes
);
  
db.Document = require(
  "./Document"
)(
  sequelize,
  DataTypes
);
db.Lease = require(
  "./Lease"
)(
  sequelize,
  DataTypes
);
Object.keys(db).forEach(
  (modelName) => {
    if (
      db[
        modelName
      ].associate
    ) {
      db[
        modelName
      ].associate(
        db
      );
    }
  }
);

const syncDB = async () => {
  try {
    await sequelize.sync({ alter: true });

    // SEED ADMIN USER
    // --------------------
   const [admin] =
  await db.User.findOrCreate({
    where: {
      email:
        "admin@gmail.com",
    },
    defaults: {
      full_name_or_company:
        "System Admin",
      email:
        "admin@gmail.com",
      phone:
        "+251900000000",
      role: "superadmin",
      status: "active",
      password:
        await hashValue(
          "admin@123"
        ),
    },
  });


    console.log("✅ Admin seeded  assigned");
  } catch (error) {
    console.error("❌ syncDB error:", error);
  }
};

module.exports = {
  ...db,
  sequelize,
  syncDB,
};