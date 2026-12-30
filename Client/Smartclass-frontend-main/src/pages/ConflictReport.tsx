
import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  RefreshCw,
  Users,
} from 'lucide-react';

import {
  fetchTimetableConflicts,
  ConflictReport as ConflictReportType,
} from '@/api/services.ts';

import { getApiErrorMessage } from '@/api/client';
import { LoadingBlock, ErrorBlock } from '@/components/Feedback';

type TimetableEntry = {
  _id: string;
  subject?: string | { name?: string };
  faculty?: string | { name?: string };
  classroom?: string | {
    roomNumber: string;
    building: string;
  };
  semester: string | number;
  division: string;
};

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

function SummaryCard({
  title,
  count,
  icon: Icon,
}: {
  title: string;
  count: number;
  icon: typeof AlertTriangle;
}) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <Icon className="h-5 w-5" />
      </div>

      <div>
        <p className="text-2xl font-semibold text-slate-900">
          {count}
        </p>
        <p className="text-sm text-slate-500">{title}</p>
      </div>
    </div>
  );
}

export default function ConflictReport() {
  const [report, setReport] = useState<ConflictReportType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await fetchTimetableConflicts();
      setReport(result);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Could not load conflict report. Make sure the backend is running.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  if (loading) {
    return (
      <div className="card">
        <LoadingBlock label="Checking timetable conflicts..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <ErrorBlock message={error} onRetry={loadReport} />
      </div>
    );
  }

  const summary = report?.summary;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            Conflict Report
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Identify faculty, classroom and division scheduling conflicts.
          </p>
        </div>

        <button
          onClick={loadReport}
          className="btn-primary inline-flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Report
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Conflicts"
          count={summary?.totalConflicts ?? 0}
          icon={AlertTriangle}
        />

        <SummaryCard
          title="Faculty Conflicts"
          count={summary?.facultyConflicts ?? 0}
          icon={Users}
        />

        <SummaryCard
          title="Classroom Conflicts"
          count={summary?.classroomConflicts ?? 0}
          icon={Building2}
        />

        <SummaryCard
          title="Division Conflicts"
          count={summary?.divisionConflicts ?? 0}
          icon={CalendarDays}
        />
      </div>

      {/* Conflict status */}
      {summary?.totalConflicts === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-10 text-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-500" />
          <h3 className="text-lg font-semibold text-slate-900">
            No Scheduling Conflicts
          </h3>
          <p className="max-w-md text-sm text-slate-500">
            Your saved timetable has passed the conflict check.
            All detected faculty, classroom and division schedules are clear.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-800">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <p className="text-sm font-medium">
              {summary?.totalConflicts} conflicting timetable pairs detected.
              Review the details below.
            </p>
          </div>

          {/* Conflict details */}
          {report?.data.map((conflict, index) => (
            <div
              key={`${conflict.firstEntry._id}-${conflict.secondEntry._id}`}
              className="card overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Conflict #{index + 1}
                  </h3>

                  <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                    <CalendarDays className="h-4 w-4" />
                    {conflict.day}
                    <Clock className="ml-2 h-4 w-4" />
                    {conflict.overlapStart} – {conflict.overlapEnd}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {conflict.types.map((type) => (
                    <span
                      key={type}
                      className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
                {[conflict.firstEntry, conflict.secondEntry].map(
                  (entry, entryIndex) => (
                    <div
                      key={entry._id}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                    >
                      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Class {entryIndex + 1}
                      </p>

                      <h4 className="font-semibold text-slate-900">
                        {getSubjectName(entry)}
                      </h4>

                      <div className="mt-3 space-y-2 text-sm text-slate-600">
                        <p>
                          <span className="font-medium">Faculty:</span>{' '}
                          {getFacultyName(entry)}
                        </p>

                        <p>
                          <span className="font-medium">Classroom:</span>{' '}
                          {getClassroomName(entry)}
                        </p>

                        <p>
                          <span className="font-medium">Semester:</span>{' '}
                          {entry.semester}
                        </p>

                        <p>
                          <span className="font-medium">Division:</span>{' '}
                          {entry.division}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
