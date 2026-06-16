const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db/connection");

// Routes
const teacherRoutes = require("./routes/teachers");
const subjectRoutes = require("./routes/subjects");
const classRoutes = require("./routes/classes");
const timetableRoutes = require("./routes/timetable");
const dashboardRoutes = require("./routes/dashboard");

const app = express();

app.use(cors());
app.use(express.json());

// Health Check
app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT NOW()"
    );

    res.json({
      status: "UP",
      database: "Connected",
      serverTime: result.rows[0].now,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      status: "DOWN",
      database: "Disconnected",
    });
  }
});

// Teacher Routes
app.use(
  "/api/teachers",
  teacherRoutes
);

// Subject Routes
app.use(
  "/api/subjects",
  subjectRoutes
);

// Class Routes
app.use(
  "/api/classes",
  classRoutes
);

// Timetable Routes
app.use(
  "/api/timetable",
  timetableRoutes
);

// Dashboard Routes
app.use(
  "/api/dashboard",
  dashboardRoutes
);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Server running on port ${PORT}`
  );
});