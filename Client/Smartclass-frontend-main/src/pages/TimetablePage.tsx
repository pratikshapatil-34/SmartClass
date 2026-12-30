import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Plus } from 'lucide-react';
import { fetchTimetable } from '@/api/services';
import { getApiErrorMessage } from '@/api/client';
import { EmptyState, ErrorBlock, LoadingBlock } from '@/components/Feedback';
import { TimetableEntry } from '@/types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function timeToMinutes(time?: string) {
  if (!time || typeof time !== "string") {
    return 0;
  }

  const [hours, minutes] = time.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 0;
  }

  return hours * 60 + minutes;
}

function formatTime(time?: string) {
  if (!time || typeof time !== "string") {
    return "--:--";
  }

  const [hours, minutes] = time.split(":");

  if (!hours || !minutes) {
    return "--:--";
  }

  const hour = Number(hours);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${minutes} ${period}`;
}

function getSubjectName(entry: TimetableEntry): string {
  return typeof entry.subject === 'string'
    ? entry.subject
    : entry.subject?.name ?? 'Unknown Subject';
}

function getFacultyName(entry: TimetableEntry): string {
  return typeof entry.faculty === 'string'
    ? entry.faculty
    : entry.faculty?.name ?? 'Unknown Faculty';
}

function getClassroomName(entry: TimetableEntry): string {
  if (typeof entry.classroom === 'string') {
    return entry.classroom;
  }

  return entry.classroom
    ? `${entry.classroom.roomNumber}, ${entry.classroom.building}`
    : 'Unknown Room';
}

export default function TimetablePage() {
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [semesterFilter, setSemesterFilter] = useState<string>('all');
const [divisionFilter, setDivisionFilter] = useState<string>('all');
const [facultyFilter, setFacultyFilter] = useState<string>('all');
const [classroomFilter, setClassroomFilter] = useState<string>('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
     const data = await fetchTimetable();

console.log("FIRST TIMETABLE ENTRY:", data[0]);
console.log("TIME VALUES:", data[0]?.startTime, data[0]?.endTime);

setEntries(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load the timetable. Make sure the backend server is running.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const semesters = useMemo(
    () => Array.from(new Set(entries.map((e) => e.semester))).sort((a, b) => a - b),
    [entries]
  );
  const divisions = useMemo(
    () => Array.from(new Set(entries.map((e) => e.division).filter(Boolean))).sort(),
    [entries]
  );
  const faculties = useMemo(
  () =>
    Array.from(
      new Set(entries.map((e) => getFacultyName(e)).filter(Boolean))
    ).sort(),
  [entries]
);

const classrooms = useMemo(
  () =>
    Array.from(
      new Set(entries.map((e) => getClassroomName(e)).filter(Boolean))
    ).sort(),
  [entries]
);
 const filtered = useMemo(
  () =>
    entries.filter(
      (e) =>
        (semesterFilter === 'all' || String(e.semester) === semesterFilter) &&
        (divisionFilter === 'all' || e.division === divisionFilter) &&
        (facultyFilter === 'all' || getFacultyName(e) === facultyFilter) &&
        (classroomFilter === 'all' || getClassroomName(e) === classroomFilter)
    ),
  [
    entries,
    semesterFilter,
    divisionFilter,
    facultyFilter,
    classroomFilter
  ]
);
 const downloadPDF = () => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  doc.setFontSize(20);
  doc.text('SmartClass - Weekly Timetable', 148, 15, {
    align: 'center',
  });

  doc.setFontSize(11);
  doc.text(
    `Semester: ${semesterFilter === 'all' ? 'All' : semesterFilter}`,
    14,
    27
  );

  doc.text(
    `Division: ${divisionFilter === 'all' ? 'All' : divisionFilter}`,
    14,
    34
  );

  doc.text(
    `Faculty: ${facultyFilter === 'all' ? 'All' : facultyFilter}`,
    14,
    41
  );

  doc.text(
    `Classroom: ${classroomFilter === 'all' ? 'All' : classroomFilter}`,
    14,
    48
  );

  const tableRows = filtered.map((entry) => [
    entry.day,
    `${formatTime(entry.startTime)} - ${formatTime(entry.endTime)}`,
    getSubjectName(entry),
    getFacultyName(entry),
    getClassroomName(entry),
  ]);

  autoTable(doc, {
    startY: 55,
    head: [['Day', 'Time', 'Subject', 'Faculty', 'Classroom']],
    body: tableRows,
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 4,
    },
    headStyles: {
      fillColor: [67, 56, 202],
      textColor: 255,
    },
  });

  doc.save(`SmartClass-Semester-${semesterFilter}-Division-${divisionFilter}.pdf`);
};


const downloadExcel = () => {
  const excelData = filtered.map((entry) => ({
    Day: entry.day,
    'Start Time': formatTime(entry.startTime),
    'End Time': formatTime(entry.endTime),
    Subject: getSubjectName(entry),
    Faculty: getFacultyName(entry),
    Classroom: getClassroomName(entry),
    Semester: entry.semester,
    Division: entry.division,
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);

  worksheet['!cols'] = [
    { wch: 15 },
    { wch: 18 },
    { wch: 18 },
    { wch: 25 },
    { wch: 25 },
    { wch: 20 },
    { wch: 12 },
    { wch: 12 },
  ];

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    'Weekly Timetable'
  );

  XLSX.writeFile(
    workbook,
    `SmartClass-Semester-${semesterFilter}-Division-${divisionFilter}.xlsx`
  );
};

  // Rows = unique time slots; columns = days.
 const slots = useMemo(() => {
  const map = new Map<string, { start: string; end: string }>();

  filtered.forEach((entry) => {
    if (!entry.startTime || !entry.endTime) return;

    const key = `${entry.startTime}-${entry.endTime}`;

    if (!map.has(key)) {
      map.set(key, {
        start: entry.startTime,
        end: entry.endTime,
      });
    }
  });

  return Array.from(map.values()).sort(
    (a, b) => timeToMinutes(a.start) - timeToMinutes(b.start)
  );
}, [filtered]);

  const cellMap = useMemo(() => {
    const map = new Map<string, TimetableEntry>();
    filtered.forEach((e) => {
      map.set(`${e.day}-${e.startTime}-${e.endTime}`, e);
    });
    return map;
  }, [filtered]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Header />
        <div className="card"><LoadingBlock label="Loading timetable…" /></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Header />
        <div className="card"><ErrorBlock message={error} onRetry={load} /></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header />

      {/* Filters */}
      <div className="card flex flex-wrap items-end gap-4 p-4">
        <div className="w-full sm:w-44">
          <label className="label-text" htmlFor="filter-semester">Semester</label>
          <select
            id="filter-semester"
            className="input-field"
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
          >
            <option value="all">All semesters</option>
            {semesters.map((s) => (
              <option key={s} value={String(s)}>Semester {s}</option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-44">
          <label className="label-text" htmlFor="filter-division">Division</label>
          <select
            id="filter-division"
            className="input-field"
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
          >
            <option value="all">All divisions</option>
            {divisions.map((d) => (
              <option key={d} value={d}>Division {d}</option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-52">
  <label className="label-text" htmlFor="filter-faculty">
    Faculty
  </label>
  <select
    id="filter-faculty"
    className="input-field"
    value={facultyFilter}
    onChange={(e) => setFacultyFilter(e.target.value)}
  >
    <option value="all">All faculty</option>
    {faculties.map((faculty) => (
      <option key={faculty} value={faculty}>
        {faculty}
      </option>
    ))}
  </select>
</div>

<div className="w-full sm:w-52">
  <label className="label-text" htmlFor="filter-classroom">
    Classroom
  </label>
  <select
    id="filter-classroom"
    className="input-field"
    value={classroomFilter}
    onChange={(e) => setClassroomFilter(e.target.value)}
  >
    <option value="all">All classrooms</option>
    {classrooms.map((classroom) => (
      <option key={classroom} value={classroom}>
        {classroom}
      </option>
    ))}
  </select>
</div>
        <p className="ml-auto pb-2.5 text-sm text-slate-500">
          {filtered.length} class{filtered.length === 1 ? '' : 'es'} shown
        </p>
      </div>
      <div className="ml-auto flex items-center gap-3 pb-2.5">
  <p className="text-sm text-slate-500">
    {filtered.length} class{filtered.length === 1 ? '' : 'es'} shown
  </p>

  <button
    type="button"
    className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
    onClick={() => {
      setSemesterFilter('all');
      setDivisionFilter('all');
      setFacultyFilter('all');
      setClassroomFilter('all');
    }}
  >
    Clear filters
  </button>
</div>
       <div className="flex flex-wrap gap-3">
  <button
    type="button"
    onClick={downloadPDF}
    disabled={filtered.length === 0}
    className="btn-primary"
  >
    Download PDF
  </button>

  <button
    type="button"
    onClick={downloadExcel}
    disabled={filtered.length === 0}
    className="btn-primary"
  >
    Download Excel
  </button>
</div>
      {entries.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No timetable yet"
            description="Generate a timetable to see the weekly schedule here."
            action={
              <Link to="/generate" className="btn-primary">
                <Plus className="h-4 w-4" />
                Generate Timetable
              </Link>
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No classes for this filter"
            description="Try a different semester or division combination."
          />
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[840px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-32 border-b border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Time
                </th>
                {DAYS.map((day) => (
                  <th
                    key={day}
                    className="border-b border-l border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map((slot) => (
                <tr key={`${slot.start}-${slot.end}`}>
                  <td className="border-b border-slate-100 px-4 py-3 align-top text-xs font-medium text-slate-500">
                    {formatTime(slot.start)}
                    <br />
                    {formatTime(slot.end)}
                  </td>
                  {DAYS.map((day) => {
                    const entry = cellMap.get(`${day}-${slot.start}-${slot.end}`);
                    return (
                      <td
                        key={day}
                        className="border-b border-l border-slate-100 px-3 py-2 align-top"
                      >
                        {entry ? (
                          <div className="rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-2">
                           
                         <p className="text-sm font-semibold text-navy-800">
                            {getSubjectName(entry)}
                          </p>
                              <p className="mt-0.5 text-xs text-slate-600">
                                {getFacultyName(entry)}
                                </p>
                                <p className="text-xs text-slate-500">
                                  Room {getClassroomName(entry)}
                                </p>

                          </div>
                        ) : (
                          <span className="text-xs text-slate-300">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Header() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Timetable</h2>
        <p className="mt-1 text-sm text-slate-500">
          Weekly schedule across semesters and divisions.
        </p>
      </div>
      <Link to="/generate" className="btn-secondary">
        <CalendarDays className="h-4 w-4" />
        Generate New
      </Link>
    </div>
  );
}
