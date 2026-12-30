
import { useState } from 'react';
import {
  Check,
  Server,
  Building2,
  CalendarDays,
  Clock,
  Save,
} from 'lucide-react';
import { api } from '@/api/client';
import { Toast } from '@/components/Toast';

export default function SettingsPage() {
  const [baseUrl, setBaseUrl] = useState(
    () => import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:5000'
  );

  const [institution, setInstitution] = useState('SmartClass Institution');
  const [department, setDepartment] = useState('Computer Engineering');
  const [academicYear, setAcademicYear] = useState('2026-2027');
  const [workingDays, setWorkingDays] = useState([
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
  ]);

  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('16:00');

  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const toggleDay = (day: string) => {
    setWorkingDays((previous) =>
      previous.includes(day)
        ? previous.filter((item) => item !== day)
        : [...previous, day]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmed = baseUrl.trim().replace(/\/+$/, '');

    if (!trimmed) {
      setToast({
        type: 'error',
        message: 'Backend URL cannot be empty.',
      });
      return;
    }

    if (!institution.trim() || !department.trim()) {
      setToast({
        type: 'error',
        message: 'Institution and department are required.',
      });
      return;
    }

    if (workingDays.length === 0) {
      setToast({
        type: 'error',
        message: 'Select at least one working day.',
      });
      return;
    }

    if (startTime >= endTime) {
      setToast({
        type: 'error',
        message: 'End time must be later than start time.',
      });
      return;
    }

    api.defaults.baseURL = trimmed;

    const settings = {
      institution,
      department,
      academicYear,
      workingDays,
      startTime,
      endTime,
    };

    localStorage.setItem('smartclass-settings', JSON.stringify(settings));

    setSaved(true);

    setToast({
      type: 'success',
      message: 'SmartClass settings saved successfully.',
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">
          Settings
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage institution details and timetable preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">

        {/* Institution Settings */}
        <section className="card space-y-5 p-6">
          <div className="flex items-center gap-3">
            <Building2 className="h-5 w-5 text-indigo-600" />
            <div>
              <h3 className="font-semibold text-slate-900">
                Institution Details
              </h3>
              <p className="text-sm text-slate-500">
                Basic academic information
              </p>
            </div>
          </div>

          <div>
            <label className="label-text">Institution Name</label>
            <input
              className="input-field"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Enter institution name"
            />
          </div>

          <div>
            <label className="label-text">Department</label>
            <input
              className="input-field"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Enter department"
            />
          </div>

          <div>
            <label className="label-text">Academic Year</label>
            <select
              className="input-field"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
            >
              <option value="2026-2027">2026-2027</option>
              <option value="2027-2028">2027-2028</option>
              <option value="2028-2029">2028-2029</option>
            </select>
          </div>
        </section>

        {/* Timetable Settings */}
        <section className="card space-y-5 p-6">
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-indigo-600" />
            <div>
              <h3 className="font-semibold text-slate-900">
                Timetable Preferences
              </h3>
              <p className="text-sm text-slate-500">
                Configure working days and hours
              </p>
            </div>
          </div>

          <div>
            <label className="label-text">Working Days</label>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
                'Saturday',
              ].map((day) => (
                <label
                  key={day}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={workingDays.includes(day)}
                    onChange={() => toggleDay(day)}
                  />
                  {day}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">College Start Time</label>
              <input
                type="time"
                className="input-field"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>

            <div>
              <label className="label-text">College End Time</label>
              <input
                type="time"
                className="input-field"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Backend Settings */}
        <section className="card space-y-5 p-6">
          <div className="flex items-center gap-3">
            <Server className="h-5 w-5 text-indigo-600" />
            <div>
              <h3 className="font-semibold text-slate-900">
                Backend Connection
              </h3>
              <p className="text-sm text-slate-500">
                Express and MongoDB server configuration
              </p>
            </div>
          </div>

          <div>
            <label className="label-text" htmlFor="backend-url">
              Backend Base URL
            </label>
            <input
              id="backend-url"
              className="input-field"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="http://localhost:5000"
            />
          </div>
        </section>

        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" />
            Save Settings
          </button>

          {saved && (
            <span className="inline-flex items-center gap-1.5 text-sm text-emerald-600">
              <Check className="h-4 w-4" />
              Saved
            </span>
          )}
        </div>
      </form>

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
