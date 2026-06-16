const express = require("express");
const router = express.Router();
const pool = require("../db/connection");

// GET All Subjects
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM subjects ORDER BY id"
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch subjects",
    });
  }
});

// GET Single Subject
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM subjects WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Subject not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch subject",
    });
  }
});

// CREATE Subject
router.post("/", async (req, res) => {
  try {
    const {
      name,
      periodsPerWeek,
    } = req.body;

    const result = await pool.query(
      `
      INSERT INTO subjects
      (name, periods_per_week)
      VALUES ($1, $2)
      RETURNING *
      `,
      [name, periodsPerWeek]
    );

    res.status(201).json(
      result.rows[0]
    );
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create subject",
    });
  }
});

// UPDATE Subject
router.put("/:id", async (req, res) => {
  try {
    const {
      name,
      periodsPerWeek,
    } = req.body;

    const result = await pool.query(
      `
      UPDATE subjects
      SET
        name = $1,
        periods_per_week = $2
      WHERE id = $3
      RETURNING *
      `,
      [
        name,
        periodsPerWeek,
        req.params.id,
      ]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update subject",
    });
  }
});

// DELETE Subject
router.delete("/:id", async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM subjects WHERE id = $1",
      [req.params.id]
    );

    res.json({
      message:
        "Subject deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete subject",
    });
  }
});

module.exports = router;