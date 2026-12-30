
export interface Faculty {
  _id: string;
  name: string;
  email: string;
  department: string;
  subjects: string[];
}

export interface FacultyFormData {
  name: string;
  email: string;
  department: string;
  subjects: string;
}

export interface Classroom {
  _id: string;
  roomNumber: string;
  building: string;
  capacity: number;
  facilities: string[];
}

export interface ClassroomFormData {
  roomNumber: string;
  building: string;
  capacity: number;
  facilities: string;
}

export interface Subject {
  _id: string;
  name: string;
  code: string;
  department: string;
  semester: number;
  duration: number;
  weeklyLectures: number;
}

export interface SubjectFormData {
  name: string;
  code: string;
  department: string;
  semester: number;
  duration: number;
  weeklyLectures: number;
}

export interface TimetableSubjectRef {
  _id: string;
  name: string;
  code: string;
}

export interface TimetableFacultyRef {
  _id: string;
  name: string;
}

export interface TimetableClassroomRef {
  _id: string;
  roomNumber: string;
  building: string;
}

export interface TimetableEntry {
  _id: string;
  semester: number;
  division: string;
  day: string;
  startTime: string;
  endTime: string;
  subject: string | TimetableSubjectRef;
  faculty: string | TimetableFacultyRef;
  classroom: string | TimetableClassroomRef;
}

export interface GenerateTimetablePayload {
  semester: number;
  division: string;
  studentCount: number;
}

export interface ActivityItem {
  action: string;
  resource: string;
  detail: string;
  at: string;
}

export type TimetableView = 'byClass' | 'byDay' | 'byFaculty' | 'byRoom';
