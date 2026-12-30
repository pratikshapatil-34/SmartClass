import { useCallback, useEffect, useState } from 'react';
import { DoorOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  createClassroom,
  deleteClassroom,
  fetchClassrooms,
  updateClassroom,
} from '@/api/services';
import { getApiErrorMessage } from '@/api/client';
import { Modal } from '@/components/Modal';
import { EmptyState, ErrorBlock, LoadingBlock } from '@/components/Feedback';
import { InlineSpinner, Toast, ToastType } from '@/components/Toast';
import { Classroom, ClassroomFormData } from '@/types';

const emptyForm: ClassroomFormData = {
  roomNumber: '',
  building: '',
  capacity: 0,
  facilities: '',
};

export default function ClassroomsPage() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ClassroomFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setClassrooms(await fetchClassrooms());
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load classrooms. Make sure the backend server is running.'));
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

  const openEdit = (room: Classroom) => {
    setEditingId(room._id);
    setForm({
      roomNumber: room.roomNumber,
      building: room.building,
      capacity: room.capacity,
      facilities: Array.isArray(room.facilities) ? room.facilities.join(', ') : '',
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.roomNumber.trim() || !form.building.trim() || !form.capacity) {
      setFormError('Please fill in room number, building and capacity.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        roomNumber: form.roomNumber.trim(),
        building: form.building.trim(),
        capacity: Number(form.capacity),
        facilities: form.facilities
          .split(',')
          .map((f) => f.trim())
          .filter(Boolean),
      };
      if (editingId) {
        await updateClassroom(editingId, payload);
        setToast({ type: 'success', message: 'Classroom updated.' });
      } else {
        await createClassroom(payload);
        setToast({ type: 'success', message: 'Classroom added.' });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(
        getApiErrorMessage(err, editingId ? 'Could not update classroom.' : 'Could not add classroom.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (room: Classroom) => {
    if (!window.confirm(`Delete room ${room.roomNumber}? This cannot be undone.`)) return;
    setDeletingId(room._id);
    try {
      await deleteClassroom(room._id);
      setToast({ type: 'success', message: `Room ${room.roomNumber} deleted.` });
      await load();
    } catch (err) {
      setToast({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not delete classroom.'),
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
            Classroom Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {classrooms.length} room{classrooms.length === 1 ? '' : 's'} registered.
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Classroom
        </button>
      </div>

      {loading ? (
        <div className="card">
          <LoadingBlock label="Loading classrooms…" />
        </div>
      ) : error ? (
        <div className="card">
          <ErrorBlock message={error} onRetry={load} />
        </div>
      ) : classrooms.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No classrooms yet"
            description="Add your first classroom so the scheduler can allocate rooms."
            action={
              <button onClick={openAdd} className="btn-primary">
                <Plus className="h-4 w-4" />
                Add Classroom
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {classrooms.map((room) => (
            <div key={room._id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <DoorOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{room.roomNumber}</p>
                    <p className="text-sm text-slate-500">{room.building}</p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 rounded-full bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-700">
                  {room.capacity} seats
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {Array.isArray(room.facilities) && room.facilities.length > 0 ? (
                  room.facilities.map((f) => (
                    <span
                      key={f}
                      className="inline-flex rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                    >
                      {f}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">No facilities listed</span>
                )}
              </div>

              <div className="mt-auto flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  onClick={() => openEdit(room)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(room)}
                  disabled={deletingId === room._id}
                  className="btn-danger !px-3 !py-1.5 text-xs"
                >
                  {deletingId === room._id ? (
                    <InlineSpinner label="Deleting…" />
                  ) : (
                    <>
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Classroom' : 'Add Classroom'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="room-number">Room number</label>
              <input
                id="room-number"
                className="input-field"
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                placeholder="A-101"
              />
            </div>
            <div>
              <label className="label-text" htmlFor="room-building">Building</label>
              <input
                id="room-building"
                className="input-field"
                value={form.building}
                onChange={(e) => setForm({ ...form, building: e.target.value })}
                placeholder="Science Block"
              />
            </div>
          </div>
          <div>
            <label className="label-text" htmlFor="room-capacity">Capacity</label>
            <input
              id="room-capacity"
              type="number"
              min={1}
              className="input-field"
              value={form.capacity || ''}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
              placeholder="60"
            />
          </div>
          <div>
            <label className="label-text" htmlFor="room-facilities">
              Facilities <span className="font-normal text-slate-400">(comma separated)</span>
            </label>
            <input
              id="room-facilities"
              className="input-field"
              value={form.facilities}
              onChange={(e) => setForm({ ...form, facilities: e.target.value })}
              placeholder="Projector, Whiteboard, AC"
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
                'Add Classroom'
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
