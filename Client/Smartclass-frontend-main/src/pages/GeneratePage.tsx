import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles, Wand2 } from 'lucide-react';
import { generateTimetable } from '@/api/services';
import type { GenerateTimetableResponse } from '@/api/services';
import { getApiErrorMessage } from '@/api/client';
import { InlineSpinner, Toast } from '@/components/Toast';
import { TimetableEntry } from '@/types';

export default function GeneratePage() {
  const [semester, setSemester] = useState(1);
  const [division, setDivision] = useState('A');
  const [studentCount, setStudentCount] = useState(60);
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [result, setResult] = useState<TimetableEntry[] | null>(null);
  const [summary, setSummary] =
  useState<GenerateTimetableResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);
setResult(null);
setSummary(null);
    if (!studentCount || studentCount < 1) {
      setToast({ type: 'error', message: 'Please enter a valid student count.' });
      return;
    }
    setGenerating(true);
    try {
  const savedSettings = localStorage.getItem('smartclass-settings');

  const settings = savedSettings
    ? JSON.parse(savedSettings)
    : {
        workingDays: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
        ],
        startTime: '09:00',
        endTime: '16:00',
      };

  const created = await generateTimetable(
  Number(semester),
  division.trim(),
  Number(studentCount),
  {
    workingDays: settings.workingDays,
    startTime: settings.startTime,
    endTime: settings.endTime,
  },
  replaceExisting
);

const count = created.totalScheduledLectures;

setResult(created.data);
setSummary(created);
      setToast({
        type: 'success',
        message: count > 0
          ? `Timetable generated with ${count} scheduled class${count === 1 ? '' : 'es'}.`
          : 'Timetable generation finished, but no classes were scheduled. Check that subjects, faculty and classrooms are set up.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not generate the timetable. Please try again.'),
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Generate Timetable</h2>
        <p className="mt-1 text-sm text-slate-500">
          The scheduler will automatically assign subjects, faculty and rooms
          based on your institution's data.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5 p-6">
        <div className="flex items-center gap-3 rounded-lg bg-indigo-50 px-4 py-3">
          <Sparkles className="h-5 w-5 shrink-0 text-indigo-500" />
          <p className="text-sm text-indigo-900">
            Make sure faculty, classrooms and subjects are set up before generating.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text" htmlFor="gen-semester">Semester</label>
            <select
              id="gen-semester"
              className="input-field"
              value={semester}
              onChange={(e) => setSemester(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text" htmlFor="gen-division">Division</label>
            <select
              id="gen-division"
              className="input-field"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
            >
              {['A', 'B', 'C', 'D'].map((d) => (
                <option key={d} value={d}>Division {d}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label-text" htmlFor="gen-students">Student count</label>
          <input
            id="gen-students"
            type="number"
            min={1}
            className="input-field"
            value={studentCount || ''}
            onChange={(e) => setStudentCount(Number(e.target.value))}
            placeholder="60"
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Used to pick a classroom with enough seats.
          </p>
        </div>
        
        <div className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
  <input
    id="replace-existing"
    type="checkbox"
    checked={replaceExisting}
    onChange={(e) => setReplaceExisting(e.target.checked)}
    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600"
  />

  <div>
    <label
      htmlFor="replace-existing"
      className="text-sm font-medium text-slate-800"
    >
      Replace existing timetable
    </label>

    <p className="mt-1 text-xs text-slate-500">
      Automatically replace the existing timetable for the selected semester
      and division after successful validation.
    </p>
  </div>
</div>

        <button
          type="submit"
          disabled={generating}
          className="btn-primary w-full !py-3 text-base"
        >
          {generating ? (
            <InlineSpinner label="Generating timetable…" />
          ) : (
            <>
              <Wand2 className="h-5 w-5" />
              Generate Timetable
            </>
          )}
        </button>

        {generating && (
          <div className="space-y-2" aria-live="polite">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-100">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-indigo-500" />
            </div>
            <p className="text-center text-xs text-slate-500">
              Assigning subjects, faculty and rooms — this may take a moment.
            </p>
          </div>
        )}
      </form>
      {summary && !generating && (
  <div className="card space-y-5 p-6">
    <div className="flex items-center gap-2">
      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
      <h3 className="font-semibold text-slate-900">
        Generation Summary
      </h3>
    </div>

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="rounded-lg bg-indigo-50 p-3">
        <p className="text-2xl font-bold text-indigo-700">
          {summary.totalRequiredLectures}
        </p>
        <p className="text-xs text-slate-600">Required</p>
      </div>

      <div className="rounded-lg bg-emerald-50 p-3">
        <p className="text-2xl font-bold text-emerald-700">
          {summary.totalScheduledLectures}
        </p>
        <p className="text-xs text-slate-600">Scheduled</p>
      </div>

      <div className="rounded-lg bg-amber-50 p-3">
        <p className="text-2xl font-bold text-amber-700">
          {Math.max(
            0,
            summary.totalRequiredLectures -
              summary.totalScheduledLectures
          )}
        </p>
        <p className="text-xs text-slate-600">Unscheduled</p>
      </div>

      <div className="rounded-lg bg-sky-50 p-3">
        <p className="text-2xl font-bold text-sky-700">
          {summary.totalRequiredLectures > 0
            ? Math.round(
                (summary.totalScheduledLectures /
                  summary.totalRequiredLectures) * 100
              )
            : 0}%
        </p>
        <p className="text-xs text-slate-600">Completion</p>
      </div>
    </div>

    <div>
      <h4 className="mb-3 text-sm font-semibold text-slate-800">
        Subject-wise Validation
      </h4>

      <div className="divide-y divide-slate-100">
        {(summary.validationResults ?? []).map((item) => (
          <div
            key={item.subject}
            className="flex items-center justify-between gap-3 py-3"
          >
            <div>
              <p className="text-sm font-medium text-slate-800">
                {item.subject}
              </p>
              <p className="text-xs text-slate-500">
                {item.scheduled} of {item.required} lectures scheduled
              </p>
            </div>

            {item.valid ? (
              <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                Valid
              </span>
            ) : (
              <span className="text-xs font-medium text-red-600">
                Incomplete
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  </div>
)}

      {result && result.length > 0 && !generating && (
        <div className="card p-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            <h3 className="text-sm font-semibold text-slate-900">
              {result.length} class{result.length === 1 ? '' : 'es'} scheduled
            </h3>
          </div>
          <ul className="mt-3 divide-y divide-slate-100">
            {result.slice(0, 5).map((entry) => (
              <li key={entry._id} className="py-2 text-sm text-slate-600">
                <span className="font-medium text-slate-800">
                  {typeof entry.subject === 'string' ? entry.subject : entry.subject.name}
                </span>{' '}
                — {entry.day}, {entry.startTime}–{entry.endTime} · {typeof entry.faculty === 'string' ? entry.faculty : entry.faculty.name} · Room {typeof entry.classroom === 'string' ? entry.classroom : 'name' in entry.classroom ? String(entry.classroom.name) : String(entry.classroom.roomNumber)}
              </li>
            ))}
          </ul>
          {result.length > 5 && (
            <p className="mt-2 text-xs text-slate-500">
              and {result.length - 5} more…
            </p>
          )}
          <Link to="/timetable" className="btn-secondary mt-4">
            View full timetable
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
