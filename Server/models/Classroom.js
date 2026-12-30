
import mongoose from "mongoose";

const classroomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: true,
    unique: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  building: {
    type: String,
    required: true
  },
  facilities: [String]
}, { timestamps: true });

const Classroom = mongoose.model("Classroom", classroomSchema);

export default Classroom;
