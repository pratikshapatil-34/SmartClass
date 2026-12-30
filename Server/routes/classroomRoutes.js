
import express from "express";
import Classroom from "../models/Classroom.js";

const router = express.Router();

// Add classroom
router.post("/", async (req, res) => {
  try {
    const classroom = await Classroom.create(req.body);
    res.status(201).json({ success: true, data: classroom });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Get all classrooms
router.get("/", async (req, res) => {
  try {
    const classrooms = await Classroom.find();
    res.json({ success: true, data: classrooms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const classroom = await Classroom.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: "Classroom not found"
      });
    }

    res.json({
      success: true,
      data: classroom
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Delete classroom
router.delete("/:id", async (req, res) => {
  try {
    const classroom = await Classroom.findByIdAndDelete(req.params.id);

    if (!classroom) {
      return res.status(404).json({ message: "Classroom not found" });
    }

    res.json({ success: true, message: "Classroom deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

export default router;
