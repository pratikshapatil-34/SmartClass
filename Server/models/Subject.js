
import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  code: {
    type: String,
    required: true,
    unique: true
  },
  department: {
    type: String,
    required: true
  },
  semester: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    default: 1
  },
  weeklyLectures: {
    type: Number,
    required: true,
    min: 1,
    max: 30,
    default: 3
  }
}, { timestamps: true });

const Subject = mongoose.model("Subject", subjectSchema);

export default Subject;
