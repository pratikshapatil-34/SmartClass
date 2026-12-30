import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import {
  createFaculty,
  deleteFaculty,
  fetchFaculty,
  updateFaculty,
} from '@/api/services';
import { getApiErrorMessage } from '@/api/client';
import { Modal } from '@/components/Modal';
import { EmptyState, ErrorBlock, LoadingBlock } from '@/components/Feedback';
import { InlineSpinner, Toast, ToastType } from '@/components/Toast';
import { Faculty, FacultyFormData } from '@/types';

const emptyForm: FacultyFormData = {
  name: '',
  email: '',
  department: '',
  subjects: '',
};

export default function FacultyPage() {
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FacultyFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setFaculty(await fetchFaculty());
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load faculty. Make sure the backend server is running.'));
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

  const openEdit = (member: Faculty) => {
    setEditingId(member._id);
    setForm({
      name: member.name,
      email: member.email,
      department: member.department,
      subjects: Array.isArray(member.subjects) ? member.subjects.join(', ') : '',
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
      subjects: form.subjects
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    if (!payload.name || !payload.email || !payload.department) {
      setFormError('Please fill in name, email and department.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateFaculty(editingId, payload);
        setToast({ type: 'success', message: 'Faculty member updated.' });
      } else {
        await createFaculty(payload);
        setToast({ type: 'success', message: 'Faculty member added.' });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(
        getApiErrorMessage(err, editingId ? 'Could not update faculty member.' : 'Could not add faculty member.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member: Faculty) => {
    if (!window.confirm(`Delete ${member.name}? This cannot be undone.`)) return;
    setDeletingId(member._id);
    try {
      await deleteFaculty(member._id);
      setToast({ type: 'success', message: `${member.name} deleted.` });
      await load();
    } catch (err) {
      setToast({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not delete faculty member.'),
      });
    } finally {
      setDeletingId(null);
    }
  };

  const visible = faculty.filter((f) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      f.name.toLowerCase().includes(q) ||
      f.email.toLowerCase().includes(q) ||
      f.department.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            Faculty Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {faculty.length} faculty member{faculty.length === 1 ? '' : 's'} registered.
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Faculty
        </button>
      </div>

      <div className="card">
        <div className="border-b border-slate-200 p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email or department…"
              className="input-field pl-9"
            />
          </div>
        </div>

        {loading ? (
          <LoadingBlock label="Loading faculty…" />
        ) : error ? (
          <ErrorBlock message={error} onRetry={load} />
        ) : faculty.length === 0 ? (
          <EmptyState
            title="No faculty yet"
            description="Add your first faculty member to start building timetables."
            action={
              <button onClick={openAdd} className="btn-primary">
                <Plus className="h-4 w-4" />
                Add Faculty
              </button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            title="No matches"
            description="No faculty members match your search."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Department</th>
                  <th className="px-5 py-3 font-medium">Subjects</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((member) => (
                  <tr key={member._id} className="transition-colors hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                          <Users className="h-4 w-4" />
                        </div>
                        <span className="font-medium text-slate-800">{member.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{member.email}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-700">
                        {member.department}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {Array.isArray(member.subjects) && member.subjects.length > 0
                        ? member.subjects.join(', ')
                        : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(member)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(member)}
                          disabled={deletingId === member._id}
                          className="btn-danger !px-3 !py-1.5 text-xs"
                        >
                          {deletingId === member._id ? (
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

      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Faculty' : 'Add Faculty'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text" htmlFor="faculty-name">Name</label>
            <input
              id="faculty-name"
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Dr. Priya Sharma"
            />
          </div>
          <div>
            <label className="label-text" htmlFor="faculty-email">Email</label>
            <input
              id="faculty-email"
              type="email"
              className="input-field"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="priya@university.edu"
            />
          </div>
          <div>
            <label className="label-text" htmlFor="faculty-department">Department</label>
            <input
              id="faculty-department"
              className="input-field"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              placeholder="Computer Science"
            />
          </div>
          <div>
            <label className="label-text" htmlFor="faculty-subjects">
              Subjects <span className="font-normal text-slate-400">(comma separated)</span>
            </label>
            <input
              id="faculty-subjects"
              className="input-field"
              value={form.subjects}
              onChange={(e) => setForm({ ...form, subjects: e.target.value })}
              placeholder="Data Structures, Algorithms"
            />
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
                'Add Faculty'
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
