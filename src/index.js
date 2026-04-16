const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const searchRoutes = require("./routes/searchRoutes");
const trendingRoute = require("./routes/trending");
const startRedis = require("./redis/index");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Start Redis TCP server on port 6380
startRedis(6380);

// Connect to MongoDB
mongoose
  .connect("mongodb://localhost:27017/searchDB")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err.message));

// Routes
app.use("/search", searchRoutes);
app.use("/trending", trendingRoute);

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Search Engine API running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Express server running on port ${PORT}`);
});