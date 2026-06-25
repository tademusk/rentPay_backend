// src/app.js

const express = require("express");
const cors = require("cors");

const app = express();

// Middlewares — allow all origins for dev (ngrok + localhost)
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(
  express.json({
    limit: "10mb",
  })
);
const path = require("path");

app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "../uploads")
  )
);

app.use(
  express.urlencoded({
    extended: true,
  })
);

// Health Check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message:
      "Rental Management API Running",
  });
});

// Routes
app.use(
  "/api/auth",
  require("./routes/auth.routes")
);

app.use(
  "/api/users",
  require("./routes/user.routes")
);


app.use(
  "/api/leases",
  require("./routes/lease.route")
);
app.use(
  "/api/properties",
  require("./routes/property.routes")
);

app.use(
  "/api/floors",
  require("./routes/floor.routes")
);

app.use(
  "/api/units",
  require("./routes/unit.routes")
);

app.use(
  "/api/tenants",
  require("./routes/tenant.routes")
);

// Not Found
app.use((req, res) => {
  res.status(404).json({
    message: "Not Found",
  });
});

module.exports = app;