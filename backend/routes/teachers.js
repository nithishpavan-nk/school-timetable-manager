const express = require("express");
const router = express.Router();
const pool = require("../db/connection");

// GET All Teachers
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM teachers ORDER BY id"
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch teachers",
    });
  }
});

// GET Single Teacher
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "SELECT * FROM teachers WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch teacher",
    });
  }
});

// POST Teacher
router.post("/", async (req, res) => {
  try {
    const {
      name,
      subject,
      classes,
    } = req.body;

    const result = await pool.query(
      `
      INSERT INTO teachers
      (name, subject, assigned_classes)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [name, subject, classes]
    );

    res.status(201).json(
      result.rows[0]
    );
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create teacher",
    });
  }
});

// UPDATE Teacher
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      subject,
      classes,
    } = req.body;

    const result = await pool.query(
      `
      UPDATE teachers
      SET
        name = $1,
        subject = $2,
        assigned_classes = $3
      WHERE id = $4
      RETURNING *
      `,
      [name, subject, classes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update teacher",
    });
  }
});

// DELETE Teacher
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM teachers WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Teacher not found",
      });
    }

    res.json({
      message:
        "Teacher deleted successfully",
      deletedTeacher:
        result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete teacher",
    });
  }
});

module.exports = router;