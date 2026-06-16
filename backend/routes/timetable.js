const express = require("express");
const router = express.Router();
const pool = require("../db/connection");

// Get Timetable By Class
router.get("/:className", async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT *
      FROM timetable_slots
      WHERE class_name = $1
      `,
      [req.params.className]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load timetable",
    });
  }
});

// Save Timetable
router.post("/save", async (req, res) => {
  try {
    const {
      className,
      timetable,
    } = req.body;

    await pool.query(
      `
      DELETE FROM timetable_slots
      WHERE class_name = $1
      `,
      [className]
    );

    for (const key in timetable) {
      const slot = timetable[key];

      const [day, period] =
        key.split("-");

      await pool.query(
        `
        INSERT INTO timetable_slots
        (
          class_name,
          day,
          period,
          subject,
          teacher
        )
        VALUES ($1,$2,$3,$4,$5)
        `,
        [
          className,
          day,
          period,
          slot.subject,
          slot.teacher,
        ]
      );
    }

    res.json({
      message:
        "Timetable saved successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to save timetable",
    });
  }
});

// Delete Timetable
router.delete("/:className", async (req, res) => {
  try {
    await pool.query(
      `
      DELETE FROM timetable_slots
      WHERE class_name = $1
      `,
      [req.params.className]
    );

    res.json({
      message:
        "Timetable deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete timetable",
    });
  }
});

module.exports = router;