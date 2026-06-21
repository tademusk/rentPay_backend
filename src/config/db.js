const { Sequelize } = require("sequelize");
const mysql = require("mysql2/promise");

require("dotenv").config();

// Sequelize instance
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "mysql",
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

// Create DB if not exists
const createDatabaseIfNotExists = async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });

    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``
    );

    console.log(
      `✅ Database "${process.env.DB_NAME}" checked/created`
    );

    await connection.end();
  } catch (error) {
    console.error(
      "❌ Database Creation Error:",
      error.message
    );

    process.exit(1);
  }
};

// Connect DB
const connectDB = async () => {
  try {
    // Create DB first
    await createDatabaseIfNotExists();

    // Authenticate sequelize
    await sequelize.authenticate();
    console.log("✅ MySQL Connected");
  } catch (error) {
    console.error(
      "❌ Database Error:",
      error.message
    );

    process.exit(1);
  }
};

module.exports = {
  sequelize,
  connectDB,
};