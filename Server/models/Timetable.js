
import mongoose from "mongoose";

const timetableSchema = new mongoose.Schema({
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
    required: true
  },
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Faculty",
    required: true
  },
  classroom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Classroom",
    required: true
  },
  day: {
    type: String,
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  duration: {
    type: Number,
    required: true,
    min: 60,
    max: 120,
    default: 60
  },
  semester: {
    type: Number,
    required: true
  },
  division: {
    type: String,
    required: true
  }
}, { timestamps: true });

const Timetable = mongoose.model("Timetable", timetableSchema);

export default Timetable;
