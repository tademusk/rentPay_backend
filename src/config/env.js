require("dotenv").config();

module.exports = {
  PORT:
    process.env.PORT,

  DB: {
    HOST:
      process.env.DB_HOST,

    PORT:
      process.env.DB_PORT,

    NAME:
      process.env.DB_NAME,

    USER:
      process.env.DB_USER,

    PASSWORD:
      process.env.DB_PASSWORD,
  },

  JWT: {
    ACCESS_SECRET:
      process.env
        .JWT_ACCESS_SECRET,

    REFRESH_SECRET:
      process.env
        .JWT_REFRESH_SECRET,

    ACCESS_EXPIRE:
      process.env
        .ACCESS_TOKEN_EXPIRE,

    REFRESH_EXPIRE:
      process.env
        .REFRESH_TOKEN_EXPIRE,
  },

  FRONTEND_URL:
    process.env
      .FRONTEND_URL,
  SYNC_WEB_URL:
    process.env
      .SYNC_WEB_URL,
}