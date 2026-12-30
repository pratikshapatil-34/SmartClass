
import express from "express";
import Subject from "../models/Subject.js";

const router = express.Router();

// Add subject
router.post("/", async (req, res) => {
  try {
    const {
      name,
      code,
      department,
      semester,
      duration,
      weeklyLectures
    } = req.body;

    if (
      !name ||
      !code ||
      !department ||
      !semester ||
      Number(weeklyLectures) < 1 ||
      Number(weeklyLectures) > 30
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid subject details and weekly lectures (1–30)."
      });
    }

    const subject = await Subject.create({
      name,
      code,
      department,
      semester: Number(semester),
      duration: Number(duration) || 60,
      weeklyLectures: Number(weeklyLectures)
    });

    res.status(201).json({
      success: true,
      data: subject
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Get all subjects
router.get("/", async (req, res) => {
  try {
    const subjects = await Subject.find();

    res.json({
      success: true,
      data: subjects
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update subject
router.put("/:id", async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        weeklyLectures: Number(req.body.weeklyLectures)
      },
      { new: true, runValidators: true }
    );

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found"
      });
    }

    res.json({
      success: true,
      data: subject
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Delete subject
router.delete("/:id", async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found"
      });
    }

    res.json({
      success: true,
      message: "Subject deleted"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

export default router;
