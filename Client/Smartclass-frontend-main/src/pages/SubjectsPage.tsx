import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  createSubject,
  deleteSubject,
  fetchSubjects,
  updateSubject,
} from '@/api/services';
import { getApiErrorMessage } from '@/api/client';
import { Modal } from '@/components/Modal';
import { EmptyState, ErrorBlock, LoadingBlock } from '@/components/Feedback';
import { InlineSpinner, Toast, ToastType } from '@/components/Toast';
import { Subject, SubjectFormData } from '@/types';

const emptyForm: SubjectFormData = {
  name: '',
  code: '',
  department: '',
  semester: 1,
  duration: 60,
  weeklyLectures: 3,
};
export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SubjectFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSubjects(await fetchSubjects());
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load subjects. Make sure the backend server is running.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (subject: Subject) => {
    setEditingId(subject._id);

    setForm({
  name: subject.name,
  code: subject.code,
  department: subject.department,
  semester: subject.semester,
  duration: subject.duration,
  weeklyLectures: subject.weeklyLectures ?? 3,
});

    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.name.trim() || !form.code.trim() || !form.department.trim()) {
      setFormError('Please fill in subject name, code and department.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
  name: form.name.trim(),
  code: form.code.trim(),
  department: form.department.trim(),
  semester: Number(form.semester),
  duration: Number(form.duration),
  weeklyLectures: Number(form.weeklyLectures),
};
      if (editingId) {
        await updateSubject(editingId, payload);
        setToast({ type: 'success', message: 'Subject updated.' });
      } else {
        await createSubject(payload);
        setToast({ type: 'success', message: 'Subject added.' });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(
        getApiErrorMessage(err, editingId ? 'Could not update subject.' : 'Could not add subject.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (subject: Subject) => {
    if (!window.confirm(`Delete ${subject.name}? This cannot be undone.`)) return;
    setDeletingId(subject._id);
    try {
      await deleteSubject(subject._id);
      setToast({ type: 'success', message: `${subject.name} deleted.` });
      await load();
    } catch (err) {
      setToast({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not delete subject.'),
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            Subject Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {subjects.length} subject{subjects.length === 1 ? '' : 's'} in the catalog.
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Subject
        </button>
      </div>

      <div className="card">
        {loading ? (
          <LoadingBlock label="Loading subjects…" />
        ) : error ? (
          <ErrorBlock message={error} onRetry={load} />
        ) : subjects.length === 0 ? (
          <EmptyState
            title="No subjects yet"
            description="Add subjects so they can be scheduled into timetables."
            action={
              <button onClick={openAdd} className="btn-primary">
                <Plus className="h-4 w-4" />
                Add Subject
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3 font-medium">Subject</th>
                  <th className="px-5 py-3 font-medium">Code</th>
                  <th className="px-5 py-3 font-medium">Department</th>
                  <th className="px-5 py-3 font-medium">Semester</th>
                  <th className="px-5 py-3 font-medium">Duration</th>
                  <th className="px-5 py-3 font-medium">Weekly Lectures</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subjects.map((subject) => (
                  <tr key={subject._id} className="transition-colors hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                          <BookOpen className="h-4 w-4" />
                        </div>
                        <span className="font-medium text-slate-800">{subject.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700">
                        {subject.code}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-700">
                        {subject.department}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">Semester {subject.semester}</td>
                    <td className="px-5 py-3.5 text-slate-600">{subject.duration} min</td>
                    <td className="px-5 py-3.5 text-slate-600">
                       {subject.weeklyLectures ?? 3} lectures
                      </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(subject)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(subject)}
                          disabled={deletingId === subject._id}
                          className="btn-danger !px-3 !py-1.5 text-xs"
                        >
                          {deletingId === subject._id ? (
                            <InlineSpinner label="Deleting…" />
                          ) : (
                            <>
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div>
</div>
      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Subject' : 'Add Subject'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text" htmlFor="subject-name">Subject name</label>
            <input
              id="subject-name"
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Data Structures"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="subject-code">Code</label>
              <input
                id="subject-code"
                className="input-field"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="CS201"
              />
            </div>
            <div>
              <label className="label-text" htmlFor="subject-department">Department</label>
              <input
                id="subject-department"
                className="input-field"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="Computer Science"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="subject-semester">Semester</label>
              <select
                id="subject-semester"
                className="input-field"
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>
            
<div>
  <label className="label-text" htmlFor="subject-duration">
    Duration <span className="font-normal text-slate-400">(minutes)</span>
  </label>
  <input
    id="subject-duration"
    type="number"
    min={60}
    max={120}
    step={15}
    className="input-field"
    value={form.duration || ''}
    onChange={(e) =>
      setForm({ ...form, duration: Number(e.target.value) })
    }
    placeholder="60"
  />
  <p className="mt-1 text-xs text-slate-500">
    Enter a duration between 60 and 120 minutes, in 15-minute increments.
  </p>
</div>

          </div>
                     <div>
            <label className="label-text" htmlFor="subject-weekly-lectures">
              Weekly Lectures
            </label>
            <input
              id="subject-weekly-lectures"
              type="number"
              min={1}
              max={30}
              className="input-field"
              value={form.weeklyLectures}
              onChange={(e) =>
                setForm({
                  ...form,
                  weeklyLectures: Number(e.target.value),
                })
              }
              placeholder="3"
            />
            <p className="mt-1 text-xs text-slate-500">
              Number of lectures this subject should have per week (1–30).
            </p>
          </div>
          {formError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary min-w-28">
              {saving ? (
                <InlineSpinner label={editingId ? 'Saving…' : 'Adding…'} />
              ) : editingId ? (
                'Save Changes'
              ) : (
                'Add Subject'
              )}
            </button>
          </div>
        </form>
      </Modal>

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
