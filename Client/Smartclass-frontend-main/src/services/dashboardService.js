
import API from "./api";

export const getDashboardData = async () => {
  const [faculty, classrooms, subjects, timetable] =
    await Promise.all([
      API.get("/faculty"),
      API.get("/classrooms"),
      API.get("/subjects"),
      API.get("/timetable")
    ]);

  return {
    faculty: faculty.data.data,
    classrooms: classrooms.data.data,
    subjects: subjects.data.data,
    timetable: timetable.data.data
  };
};
