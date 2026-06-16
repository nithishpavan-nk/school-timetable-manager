const express = require("express");
const router = express.Router();
const pool = require("../db/connection");

router.get("/stats", async (req, res) => {
  try {
    const teachers = await pool.query(
      "SELECT COUNT(*) FROM teachers"
    );

    const subjects = await pool.query(
      "SELECT COUNT(*) FROM subjects"
    );

    const classes = await pool.query(
      "SELECT COUNT(*) FROM classes"
    );

    const timetables = await pool.query(
      `
      SELECT COUNT(DISTINCT class_name)
      FROM timetable_slots
      `
    );

    res.json({
      teachers: Number(
        teachers.rows[0].count
      ),
      subjects: Number(
        subjects.rows[0].count
      ),
      classes: Number(
        classes.rows[0].count
      ),
      timetables: Number(
        timetables.rows[0].count
      ),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Failed to load dashboard stats",
    });
  }
});

module.exports = router;