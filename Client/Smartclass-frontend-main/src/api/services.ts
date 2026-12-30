
import { Faculty, Classroom, Subject, TimetableEntry } from '@/types';
import { api } from './client';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface TimetableConflict {
  types: string[];
  day: string;
  overlapStart: string;
  overlapEnd: string;
  firstEntry: TimetableEntry;
  secondEntry: TimetableEntry;
}

export interface ConflictSummary {
  totalConflicts: number;
  facultyConflicts: number;
  classroomConflicts: number;
  divisionConflicts: number;
}

export interface ConflictReport {
  success: boolean;
  message: string;
  summary: ConflictSummary;
  data: TimetableConflict[];
}

async function getData<T>(url: string): Promise<T> {
  const res = await api.get<ApiResponse<T>>(url);
  return res.data.data;
}

async function postData<T>(
  url: string,
  payload: unknown
): Promise<T> {
  const res = await api.post<ApiResponse<T>>(url, payload);
  return res.data.data;
}

export async function fetchFaculty(): Promise<Faculty[]> {
  return getData<Faculty[]>('/faculty');
}

export async function createFaculty(
  data: Omit<Faculty, '_id'>
): Promise<Faculty> {
  return postData<Faculty>('/faculty', data);
}
export async function updateFaculty(
  id: string,
  data: Omit<Faculty, '_id'>
): Promise<Faculty> {
  const res = await api.put<ApiResponse<Faculty>>(
    `/faculty/${id}`,
    data
  );

  return res.data.data;
}
export async function deleteFaculty(id: string): Promise<void> {
  await api.delete(`/faculty/${id}`);
}

export async function fetchClassrooms(): Promise<Classroom[]> {
  return getData<Classroom[]>('/classrooms');
}

export async function createClassroom(
  data: Omit<Classroom, '_id'>
): Promise<Classroom> {
  return postData<Classroom>('/classrooms', data);
}

export async function updateClassroom(
  id: string,
  data: Omit<Classroom, '_id'>
): Promise<Classroom> {
  const res = await api.put<ApiResponse<Classroom>>(
    `/classrooms/${id}`,
    data
  );

  return res.data.data;
}

export async function deleteClassroom(id: string): Promise<void> {
  await api.delete(`/classrooms/${id}`);
}

export async function fetchSubjects(): Promise<Subject[]> {
  return getData<Subject[]>('/subjects');
}

export async function createSubject(
  data: Omit<Subject, '_id'>
): Promise<Subject> {
  return postData<Subject>('/subjects', data);
}

export async function updateSubject(
  id: string,
  data: Omit<Subject, '_id'>
): Promise<Subject> {
  const res = await api.put<ApiResponse<Subject>>(
    `/subjects/${id}`,
    data
  );

  return res.data.data;
}

export async function deleteSubject(id: string): Promise<void> {
  await api.delete(`/subjects/${id}`);
}

export async function fetchTimetable(): Promise<TimetableEntry[]> {
  return getData<TimetableEntry[]>('/timetable');
}


export interface TimetableSettings {
  workingDays: string[];
  startTime: string;
  endTime: string;
}

export async function generateTimetable(
  semester: number,
  division: string,
  studentCount: number,
  settings: TimetableSettings,
  replaceExisting = false
): Promise<GenerateTimetableResponse> {
  const res = await api.post<GenerateTimetableResponse>(
    '/timetable/generate',
    {
      semester,
      division,
      studentCount,
      settings,
      replaceExisting,
    }
  );

  return res.data;
}


export interface GenerateTimetableResponse {
  success: boolean;
  message: string;
  totalClasses: number;
  totalRequiredLectures: number;
  totalScheduledLectures: number;
  validationResults: {
    subject: string;
    required: number;
    scheduled: number;
    valid: boolean;
  }[];
  data: TimetableEntry[];
}

export async function fetchTimetableConflicts(): Promise<ConflictReport> {
  const res = await api.get<ConflictReport>('/timetable/conflicts');
  return res.data;
}
