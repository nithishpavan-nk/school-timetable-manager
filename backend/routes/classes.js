const express = require("express");
const router = express.Router();
const pool = require("../db/connection");

// GET All Classes
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM classes ORDER BY id"
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch classes",
    });
  }
});

// GET Single Class
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM classes WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Class not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch class",
    });
  }
});

// CREATE Class
router.post("/", async (req, res) => {
  try {
    const {
      grade,
      section,
      strength,
    } = req.body;

    const result = await pool.query(
      `
      INSERT INTO classes
      (grade, section, strength)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [grade, section, strength]
    );

    res.status(201).json(
      result.rows[0]
    );
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create class",
    });
  }
});

// UPDATE Class
router.put("/:id", async (req, res) => {
  try {
    const {
      grade,
      section,
      strength,
    } = req.body;

    const result = await pool.query(
      `
      UPDATE classes
      SET
        grade = $1,
        section = $2,
        strength = $3
      WHERE id = $4
      RETURNING *
      `,
      [
        grade,
        section,
        strength,
        req.params.id,
      ]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update class",
    });
  }
});

// DELETE Class
router.delete("/:id", async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM classes WHERE id = $1",
      [req.params.id]
    );

    res.json({
      message:
        "Class deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete class",
    });
  }
});

module.exports = router;