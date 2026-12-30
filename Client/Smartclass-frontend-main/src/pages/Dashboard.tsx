import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Building2,
  CalendarDays,
  Clock,
  GraduationCap,
  Users,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { fetchClassrooms, fetchFaculty, fetchSubjects, fetchTimetable } from '@/api/services';
import { getApiErrorMessage } from '@/api/client';
import { LoadingBlock, ErrorBlock, EmptyState } from '@/components/Feedback';
import { TimetableEntry } from '@/types';


interface Stats {
  faculty: number;
  classrooms: number;
  subjects: number;
  scheduled: number;
}

const quickActions = [
  {
    to: '/faculty',
    label: 'Add Faculty',
    description: 'Manage teaching staff',
    icon: Users,
  },
  {
    to: '/classrooms',
    label: 'Add Classroom',
    description: 'Register rooms & facilities',
    icon: Building2,
  },
  {
    to: '/subjects',
    label: 'Add Subject',
    description: 'Define course catalog',
    icon: GraduationCap,
  },
  {
    to: '/generate',
    label: 'Generate Timetable',
    description: 'Auto-schedule classes',
    icon: CalendarDays,
  },
];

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

function formatDashboardTime(time?: string): string {
  if (!time) return '--:--';

  const [hours, minutes] = time.split(':').map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return '--:--';

  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
}

function describeEntry(entry: TimetableEntry): string {
  return `Semester ${entry.semester}${
    entry.division ? ` Div ${entry.division}` : ''
  } — ${getSubjectName(entry)} with ${getFacultyName(entry)} in ${getClassroomName(entry)}`;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<TimetableEntry[]>([]);
  const [timetableData, setTimetableData] = useState<TimetableEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [faculty, classrooms, subjects, timetable] = await Promise.all([
        fetchFaculty(),
        fetchClassrooms(),
        fetchSubjects(),
        fetchTimetable(),
      ]);
      setStats({
        faculty: faculty.length,
        classrooms: classrooms.length,
        subjects: subjects.length,
        scheduled: timetable.length,
      });
      setTimetableData(timetable);
      // Most recent activity = latest entries by day/period from the timetable.
      setRecent(timetable.slice(0, 6));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load dashboard data. Make sure the backend server is running.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Weekly class distribution
const weeklyChartData = useMemo(() => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return days.map((day) => ({
    day: day.substring(0, 3),
    classes: timetableData.filter(
      (entry) => entry.day === day
    ).length,
  }));
}, [timetableData]);

// Subject-wise lecture distribution
const subjectChartData = useMemo(() => {
  const counts: Record<string, number> = {};

  timetableData.forEach((entry) => {
    const name = getSubjectName(entry);
    counts[name] = (counts[name] || 0) + 1;
  });

  return Object.entries(counts).map(([name, value]) => ({
    name,
    value,
  }));
}, [timetableData]);

// Faculty workload
const facultyChartData = useMemo(() => {
  const counts: Record<string, { classes: number; teachingHours: number }> = {};

  timetableData.forEach((entry) => {
  const name = getFacultyName(entry);

  if (!counts[name]) {
    counts[name] = { classes: 0, teachingHours: 0 };
  }

  counts[name].classes += 1;

  const startTime = entry.startTime;
  const endTime = entry.endTime;

  if (
    typeof startTime === 'string' &&
    typeof endTime === 'string' &&
    startTime.includes(':') &&
    endTime.includes(':')
  ) {
    const [startHours, startMinutes] = startTime.split(':').map(Number);
    const [endHours, endMinutes] = endTime.split(':').map(Number);

    const durationMinutes =
      endHours * 60 +
      endMinutes -
      (startHours * 60 + startMinutes);

    if (
      Number.isFinite(durationMinutes) &&
      durationMinutes > 0
    ) {
      counts[name].teachingHours += durationMinutes / 60;
    }
  }
});

  return Object.entries(counts)
    .map(([name, workload]) => ({ name, ...workload }))
    .sort((a, b) => b.classes - a.classes)
    .slice(0, 6);
}, [timetableData]);

  const statCards = [
    { label: 'Total Faculty', value: stats?.faculty, icon: Users, to: '/faculty' },
    { label: 'Total Classrooms', value: stats?.classrooms, icon: Building2, to: '/classrooms' },
    { label: 'Total Subjects', value: stats?.subjects, icon: GraduationCap, to: '/subjects' },
    { label: 'Scheduled Classes', value: stats?.scheduled, icon: CalendarDays, to: '/timetable' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-500">
          Overview of your institution's scheduling data.
        </p>
      </div>

      {loading ? (
        <div className="card">
          <LoadingBlock label="Loading dashboard…" />
        </div>
      ) : error ? (
        <div className="card">
          <ErrorBlock message={error} onRetry={load} />
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map(({ label, value, icon: Icon, to }) => (
              <Link
                key={label}
                to={to}
                className="card group flex items-center gap-4 p-5 transition-shadow duration-200 hover:shadow-card-hover"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-2xl font-semibold text-slate-900">
                    {value ?? '—'}
                  </p>
                  <p className="truncate text-sm text-slate-500">{label}</p>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-slate-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-indigo-400" />
              </Link>
            ))}
          </div>

          {/* Quick actions */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Quick actions</h3>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {quickActions.map(({ to, label, description, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="card group p-5 transition-shadow duration-200 hover:shadow-card-hover"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                    {label}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500">{description}</p>
                </Link>
              ))}
            </div>
          </div>
          {/* Analytics Charts */}
<div className="space-y-4">
  <div>
    <h3 className="text-sm font-semibold text-slate-900">
      Scheduling Analytics
    </h3>
    <p className="mt-1 text-sm text-slate-500">
      Visual overview of your institution's timetable.
    </p>
  </div>

  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

    {/* Weekly Class Distribution */}
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-slate-900">
        Weekly Class Distribution
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Scheduled classes across weekdays
      </p>

      <div className="mt-5 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyChartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="day" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar
              dataKey="classes"
              name="Classes"
              fill="#6366f1"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* Subject Distribution */}
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-slate-900">
        Subject Distribution
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Scheduled lectures by subject
      </p>

      <div className="mt-5 h-64">
        {subjectChartData.length === 0 ? (
          <p className="flex h-full items-center justify-center text-sm text-slate-400">
            No subject data available.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={subjectChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={85}
                label
              >
                {subjectChartData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={[
                      '#6366f1',
                      '#06b6d4',
                      '#10b981',
                      '#f59e0b',
                      '#ec4899',
                      '#8b5cf6',
                    ][index % 6]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>

    {/* Faculty Workload */}
    {/* Advanced Faculty Workload */}
<div className="card p-5 xl:col-span-2">
  <h3 className="text-sm font-semibold text-slate-900">
    Faculty Workload Analysis
  </h3>

  <p className="mt-1 text-xs text-slate-500">
    Weekly teaching hours and scheduled lectures
  </p>

  {facultyChartData.length === 0 ? (
    <p className="flex h-64 items-center justify-center text-sm text-slate-400">
      No faculty workload data available.
    </p>
  ) : (
    <>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg bg-indigo-50 p-4">
          <p className="text-2xl font-bold text-indigo-700">
            {facultyChartData.length}
          </p>
          <p className="text-xs text-slate-600">
            Active Faculty
          </p>
        </div>

        <div className="rounded-lg bg-sky-50 p-4">
          <p className="text-2xl font-bold text-sky-700">
            {facultyChartData.reduce(
              (total, item) => total + item.classes,
              0
            )}
          </p>
          <p className="text-xs text-slate-600">
            Total Lectures
          </p>
        </div>

        <div className="rounded-lg bg-emerald-50 p-4">
          <p className="text-2xl font-bold text-slate-900">
             {facultyChartData
                       .reduce(
                (sum, faculty) => sum + (Number(faculty.teachingHours) || 0),
                 0).toFixed(2)}
                   </p>
          <p className="text-xs text-slate-600">
            Total Teaching Hours
          </p>
        </div>
      </div>

      <div className="mt-6 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={facultyChartData}
            layout="vertical"
            margin={{ left: 20, right: 30 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />

            <XAxis
              type="number"
              allowDecimals
            />

            <YAxis
              type="category"
              dataKey="name"
              width={110}
              tick={{ fontSize: 12 }}
            />

            <Tooltip
              formatter={(value, name) => [
                name === 'Teaching Hours'
                  ? `${value} hours`
                  : `${value} lectures`,
                name,
              ]}
            />

            <Legend />

            <Bar
              dataKey="teachingHours"
              name="Teaching Hours"
              fill="#6366f1"
              radius={[0, 5, 5, 0]}
            />

            <Bar
              dataKey="classes"
              name="Lectures"
              fill="#0ea5e9"
              radius={[0, 5, 5, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-4">
        <h4 className="mb-3 text-sm font-semibold text-slate-800">
          Faculty Workload Details
        </h4>

        {facultyChartData.map((faculty) => (
          <div
            key={faculty.name}
            className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0"
          >
            <span className="text-sm font-medium text-slate-700">
              {faculty.name}
            </span>

            <div className="text-right">
              <p className="text-sm font-semibold text-slate-900">
                {faculty.teachingHours} hours
              </p>
              <p className="text-xs text-slate-500">
                {faculty.classes} lectures
              </p>
            </div>
          </div>
        ))}
      </div>
    </>
  )}
</div>

  </div>
</div>

          {/* Recent timetable activity */}
          <div className="card">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-indigo-500" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Recent timetable activity
                </h3>
              </div>
              <Link
                to="/timetable"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                View timetable
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {recent.length === 0 ? (
              <EmptyState
                title="No scheduled classes yet"
                description="Once you generate a timetable, the latest scheduled classes will appear here."
                action={
                  <Link to="/generate" className="btn-primary">
                    <CalendarDays className="h-4 w-4" />
                    Generate Timetable
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {recent.map((entry) => (
                  <li key={entry._id} className="flex items-start gap-3 px-5 py-3.5">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100">
                      <Clock className="h-4 w-4 text-slate-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800">
                        {entry.day} · {formatDashboardTime(entry.startTime)} – {formatDashboardTime(entry.endTime)}
                      </p>
                      <p className="mt-0.5 truncate text-sm text-slate-500">
                        {describeEntry(entry)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
