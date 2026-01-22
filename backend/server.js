require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const applicationRoutes = require("./routes/applicationRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express(); // ✅ app created FIRST
const PORT = process.env.PORT || 5000;

// connect database
connectDB();

// middleware
app.use(cors());
app.use(express.json());

// routes
app.use("/api/applications", applicationRoutes);
app.use("/api/auth", authRoutes);

// root route (optional but useful)
app.get("/", (req, res) => {
  res.send("Backend server is running 🚀");
});

// start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log("MongoDB connected");
});
