
import express from "express";
import Subject from "../models/Subject.js";
import Faculty from "../models/Faculty.js";
import Classroom from "../models/Classroom.js";
import Timetable from "../models/Timetable.js";

const router = express.Router();

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday"
];


function createSessionWindows(startTime, endTime) {
  const start = toMinutes(startTime);
  const end = toMinutes(endTime);

  return [
    {
      start: toTime(start),
      end: toTime(Math.min(start + 120, end))
    },
    {
      start: toTime(start + 135),
      end: toTime(Math.min(start + 255, end))
    },
    {
      start: toTime(start + 300),
      end: toTime(end)
    }
  ].filter(window =>
    toMinutes(window.end) > toMinutes(window.start)
  );
}


function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

// Generate valid 15-minute start intervals for a lecture duration

function buildSlots(duration, sessionWindows) {
  const availableSlots = [];

  for (const window of sessionWindows) {
    const windowStart = toMinutes(window.start);
    const windowEnd = toMinutes(window.end);

    for (
      let start = windowStart;
      start + duration <= windowEnd;
      start += 15
    ) {
      availableSlots.push({
        start: toTime(start),
        end: toTime(start + duration)
      });
    }
  }

  return availableSlots;
}



const overlaps = (a, b) => {
  const aStart = a.startTime || a.start;
  const aEnd = a.endTime || a.end;
  const bStart = b.startTime || b.start;
  const bEnd = b.endTime || b.end;

  return aStart < bEnd && aEnd > bStart;
};

// Generate timetable based on weekly lecture requirements
router.post("/generate", async (req, res) => {
  try {
    const {
  semester,
  division,
  studentCount,
  replaceExisting = false
} = req.body;

    const settings = req.body.settings || {};

    const validDays = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday"
    ];

    const defaultDays = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday"
    ];

    const workingDays = Array.isArray(settings.workingDays)
  ? [...new Set(settings.workingDays)]
  : defaultDays;

    const startTime = settings.startTime || "09:00";
    const endTime = settings.endTime || "16:00";

    if (
      workingDays.length === 0 ||
      !workingDays.every(day => validDays.includes(day))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select valid working days."
      });
    }

    if (
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) ||
      toMinutes(endTime) <= toMinutes(startTime)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid college start and end times."
      });
    }

    const sessionWindows = createSessionWindows(startTime, endTime);

    if (sessionWindows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Unable to create timetable sessions for these timings."
      });
    }

    // Validate input
    if (
      !Number.isInteger(Number(semester)) ||
      Number(semester) < 1 ||
      !division?.trim() ||
      !Number.isInteger(Number(studentCount)) ||
      Number(studentCount) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid semester, division and studentCount."
      });
    }

    const selectedSemester = Number(semester);
    const selectedDivision = division.trim();
    const selectedStudentCount = Number(studentCount);

    // Fetch subjects, faculty and suitable classrooms
    const subjects = await Subject.find({
      semester: selectedSemester
    });

    const facultyList = await Faculty.find();

    const classrooms = await Classroom.find({
      capacity: { $gte: selectedStudentCount }
    });

    if (!subjects.length || !facultyList.length || !classrooms.length) {
      return res.status(400).json({
        success: false,
        message: "Insufficient subjects, faculty or classrooms."
      });
    }

    // Check whether this division already has a timetable
    const existingForDivision = await Timetable.find({
      semester: selectedSemester,
      division: selectedDivision
    });

    if (existingForDivision.length > 0 && !replaceExisting) {
      return res.status(409).json({
        success: false,
        message: "A timetable already exists for this semester and division. Delete the existing timetable before generating a new one."
      });
    }

    // Calculate required weekly lectures
    const subjectRequirements = subjects.map(subject => ({
      subject,
      weeklyLectures: subject.weeklyLectures ?? 3
    }));

    const totalRequired = subjectRequirements.reduce(
      (total, item) => total + Number(item.weeklyLectures),
      0
    );

    // Maximum available slots = 5 days × 6 slots
   if (
  subjectRequirements.some(item =>
    !Number.isInteger(Number(item.weeklyLectures)) ||
    Number(item.weeklyLectures) < 1 ||
    Number(item.weeklyLectures) > 30
  )
) {
  return res.status(400).json({
    success: false,
    message: "Invalid weekly lecture requirements."
  });
}

    // Fetch all timetable entries to check global faculty and room conflicts
    const existing = await Timetable.find({
  $nor: [
    {
      semester: selectedSemester,
      division: selectedDivision
    }
  ]
});

    const generated = [];
    const occupied = [...existing];

    // Schedule every subject the required number of times
    // Schedule subjects across the week using balanced allocation
const subjectDayCount = new Map();

for (const item of subjectRequirements) {
  const subject = item.subject;

  const qualifiedFaculty = facultyList.filter(faculty =>
    (faculty.subjects || []).some(s =>
      s.toLowerCase() === subject.code.toLowerCase() ||
      s.toLowerCase() === subject.name.toLowerCase()
    )
  );

  if (!qualifiedFaculty.length) {
    return res.status(400).json({
      success: false,
      message: `No qualified faculty found for ${subject.name}.`
    });
  }

  const duration =
    Number(subject.duration) === 1
      ? 60
      : Number(subject.duration) || 60;

  if (
    duration < 60 ||
    duration > 120 ||
    duration % 15 !== 0
  ) {
    return res.status(400).json({
      success: false,
      message: `Invalid duration for ${subject.name}.`
    });
  }

  const slots = buildSlots(duration, sessionWindows);

if (slots.length === 0) {
  return res.status(400).json({
    success: false,
    message: `No available time slots for ${subject.name} with the selected college timings.`
  });
}

  subjectDayCount.set(String(subject._id), new Set());

  for (let lecture = 1; lecture <= item.weeklyLectures; lecture++) {
    let allocated = false;

    // Prefer days on which this subject has not been scheduled
    const usedDays = subjectDayCount.get(String(subject._id));

    const orderedDays = [
  ...workingDays.filter(day => !usedDays.has(day)),
  ...workingDays.filter(day => usedDays.has(day))
];

    for (const day of orderedDays) {
      if (allocated) break;

      for (const slot of slots) {
        if (allocated) break;

        for (const faculty of qualifiedFaculty) {
          if (allocated) break;

          for (const classroom of classrooms) {
            const conflict = occupied.some(entry => {
              if (entry.day !== day || !overlaps(slot, entry)) {
                return false;
              }

              const sameFaculty =
                String(entry.faculty?._id || entry.faculty) ===
                String(faculty._id);

              const sameRoom =
                String(entry.classroom?._id || entry.classroom) ===
                String(classroom._id);

              const sameDivision =
                Number(entry.semester) === selectedSemester &&
                entry.division === selectedDivision;

              return sameFaculty || sameRoom || sameDivision;
            });

            if (!conflict) {
              const newEntry = {
  subject: subject._id,
  faculty: faculty._id,
  classroom: classroom._id,
  day,
  startTime: slot.start,
  endTime: slot.end,
  duration,
  semester: selectedSemester,
  division: selectedDivision
};

              generated.push(newEntry);
              occupied.push(newEntry);

              usedDays.add(day);
              allocated = true;
              break;
            }
          }
        }
      }
    }

    if (!allocated) {
      return res.status(409).json({
        success: false,
        message: `Unable to schedule lecture ${lecture} of ${subject.name}. Not enough available slots.`
      });
    }
  }
}

    // Validate weekly lecture allocation
const validationResults = subjectRequirements.map(item => {
  const subjectId = String(item.subject._id);

  const scheduledCount = generated.filter(
    entry => String(entry.subject) === subjectId
  ).length;

  return {
    subject: item.subject.name,
    required: Number(item.weeklyLectures),
    scheduled: scheduledCount,
    valid: scheduledCount === Number(item.weeklyLectures)
  };
});

const allSubjectsValid = validationResults.every(
  item => item.valid
);

if (!allSubjectsValid) {
  return res.status(409).json({
    success: false,
    message: "Weekly lecture validation failed.",
    validationResults
  });
}

// Final timetable validation
const finalValidationErrors = [];

for (const entry of generated) {
  // Check working day
  if (!workingDays.includes(entry.day)) {
    finalValidationErrors.push(
      `${entry.day}: Invalid working day.`
    );
  }

  // Check college timings
  const entryStart = toMinutes(entry.startTime);
  const entryEnd = toMinutes(entry.endTime);

  if (
    entryStart < toMinutes(startTime) ||
    entryEnd > toMinutes(endTime)
  ) {
    finalValidationErrors.push(
      `${entry.day}: Class outside college timings.`
    );
  }

  // Check that class fits entirely inside one session
  const fitsSession = sessionWindows.some(window =>
    entryStart >= toMinutes(window.start) &&
    entryEnd <= toMinutes(window.end)
  );

  if (!fitsSession) {
    finalValidationErrors.push(
      `${entry.day}: Class scheduled during a break or lunch.`
    );
  }
}

// Check duplicate faculty, classroom and division overlaps
for (let i = 0; i < generated.length; i++) {
  for (let j = i + 1; j < generated.length; j++) {
    const first = generated[i];
    const second = generated[j];

    if (
      first.day !== second.day ||
      !overlaps(first, second)
    ) {
      continue;
    }

    const sameFaculty =
      String(first.faculty) === String(second.faculty);

    const sameClassroom =
      String(first.classroom) === String(second.classroom);

    const sameDivision =
      first.semester === second.semester &&
      first.division === second.division;

    if (sameFaculty || sameClassroom || sameDivision) {
      finalValidationErrors.push(
        `Conflict detected on ${first.day}.`
      );
    }
  }
}

if (finalValidationErrors.length > 0) {
  return res.status(409).json({
    success: false,
    message: "Final timetable validation failed.",
    errors: finalValidationErrors
  });
}
// Save all generated entries after successful validation
if (replaceExisting && existingForDivision.length > 0) {
  await Timetable.deleteMany({
    semester: selectedSemester,
    division: selectedDivision
  });
}

const saved = await Timetable.insertMany(generated);

    return res.status(201).json({
  success: true,
  message: "Weekly timetable generated and validated successfully.",
  totalClasses: saved.length,
  totalRequiredLectures: totalRequired,
  totalScheduledLectures: saved.length,
  validationResults,
  data: saved
});

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

 
// Get timetable
router.get("/", async (req, res) => {
  try {
    const timetable = await Timetable.find()
      .populate("subject")
      .populate("faculty")
      .populate("classroom");

    res.json({
      success: true,
      data: timetable
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


// Detect timetable conflicts
router.get("/conflicts", async (req, res) => {
  try {
    const timetable = await Timetable.find()
      .populate("subject")
      .populate("faculty")
      .populate("classroom");

    const conflicts = [];

    // Get MongoDB ID from populated or unpopulated references
    const getId = (value) => {
      if (!value) return "";
      return String(value._id || value);
    };

    // Compare every timetable entry with the remaining entries
    for (let i = 0; i < timetable.length; i++) {
      for (let j = i + 1; j < timetable.length; j++) {
        const first = timetable[i];
        const second = timetable[j];

        // Conflicts can only occur on the same day
        if (first.day !== second.day) {
          continue;
        }

        // Skip entries with invalid time information
        if (
          !first.startTime ||
          !first.endTime ||
          !second.startTime ||
          !second.endTime
        ) {
          continue;
        }

        if (!overlaps(first, second)) {
          continue;
        }

        const types = [];

        // Faculty conflict
        if (getId(first.faculty) === getId(second.faculty)) {
          types.push("Faculty Conflict");
        }

        // Classroom conflict
        if (getId(first.classroom) === getId(second.classroom)) {
          types.push("Classroom Conflict");
        }

        // Same semester and division conflict
        if (
          Number(first.semester) === Number(second.semester) &&
          first.division === second.division
        ) {
          types.push("Division Conflict");
        }

        if (types.length > 0) {
          conflicts.push({
            types,
            day: first.day,
            overlapStart:
              first.startTime > second.startTime
                ? first.startTime
                : second.startTime,
            overlapEnd:
              first.endTime < second.endTime
                ? first.endTime
                : second.endTime,
            firstEntry: first,
            secondEntry: second
          });
        }
      }
    }

    // Calculate conflict summary
    const summary = {
      totalConflicts: conflicts.length,
      facultyConflicts: 0,
      classroomConflicts: 0,
      divisionConflicts: 0
    };

    conflicts.forEach((conflict) => {
      if (conflict.types.includes("Faculty Conflict")) {
        summary.facultyConflicts++;
      }

      if (conflict.types.includes("Classroom Conflict")) {
        summary.classroomConflicts++;
      }

      if (conflict.types.includes("Division Conflict")) {
        summary.divisionConflicts++;
      }
    });

    return res.status(200).json({
      success: true,
      message:
        conflicts.length === 0
          ? "No timetable conflicts detected."
          : "Timetable conflicts detected.",
      summary,
      data: conflicts
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete timetable for a specific semester and division
router.delete("/:semester/:division", async (req, res) => {
  try {
    const semester = Number(req.params.semester);
    const division = req.params.division.trim();

    if (!Number.isInteger(semester) || semester < 1 || !division) {
      return res.status(400).json({
        success: false,
        message: "Invalid semester or division."
      });
    }

    const result = await Timetable.deleteMany({
      semester,
      division
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "No timetable found for this semester and division."
      });
    }

    res.json({
      success: true,
      message: `Timetable for semester ${semester}, division ${division} deleted successfully.`,
      deletedCount: result.deletedCount
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;
