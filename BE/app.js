require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");

const routes = require("./src/routes");
const errorHandler = require("./src/middleware/errorHandler");
const notFound = require("./src/middleware/notFound");

const app = express();
const port = process.env.PORT || 5000;
const host = process.env.HOST || "0.0.0.0";
const clientOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((origin) => origin.trim())
  : true;

app.use(
  cors({
    origin: clientOrigins,
    credentials: Boolean(process.env.CLIENT_URL),
  })
);
app.use(express.json({ limit: "8mb" }));
app.use(express.urlencoded({ extended: true, limit: "8mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Civic report API is running",
    endpoints: {
      health: "/api/health",
      auth: "/api/auth",
      reports: "/api/reports",
      stats: "/api/stats",
    },
  });
});

app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  app.listen(port, host, () => {
    console.log(`API server running on http://${host}:${port}`);
  });
}

module.exports = app;
