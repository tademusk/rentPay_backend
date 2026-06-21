

require("dotenv").config();

const app = require("./src/app");
const { connectDB } = require("./src/config/db");

const {
  sequelize,
  syncDB,
} = require("./src/models");

const PORT =
  process.env.PORT || 5000;

async function startServer() {
  try {
   await connectDB();
    // Test Database Connection
    await sequelize.authenticate();

    console.log(
      "✅ Database Connected"
    );

    // Sync Tables + Seed Data
    await syncDB();

    app.listen(PORT, () => {
      console.log(
        `🚀 Server running on port ${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "❌ Server startup failed:",
      error
    );

    process.exit(1);
  }
}

startServer();