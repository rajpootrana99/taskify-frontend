import { useEffect, useState, useCallback } from 'react';
import { taskAPI, userAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import StatusBadge, { PriorityBadge } from '../components/StatusBadge';
import Modal from '../components/Modal';
import CustomSelect from '../components/CustomSelect';
import TaskDetailModal from '../components/TaskDetailModal';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Filter, Search, Eye } from 'lucide-react';

const STATUS_OPTIONS = ['todo', 'inprogress', 'completed'];
const PRIORITY_OPTIONS = ['low', 'medium', 'high'];

const emptyForm = {
  title: '', description: '', assignedTo: '', priority: 'medium',
  dueDate: '', status: 'todo',
};

const Tasks = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewTask, setViewTask] = useState(null);
  const [editTask, setEditTask] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [t, u] = await Promise.all([
        taskAPI.getAll(),
        isAdmin ? userAPI.getAll() : Promise.resolve({ data: [] }),
      ]);
      setTasks(t.data);
      setUsers(u.data.filter((x) => x.role === 'employee'));
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditTask(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditTask(task);
    setForm({
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo?._id || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      status: task.status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editTask) {
        await taskAPI.update(editTask._id, form);
        toast.success('Task updated');
      } else {
        await taskAPI.create(form);
        toast.success('Task created & assigned');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await taskAPI.delete(id);
      toast.success('Task deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await taskAPI.updateStatus(id, status);
      toast.success('Status updated');
      load();
    } catch {
      toast.error('Update failed');
    }
  };

  const filtered = tasks
    .filter((t) => statusFilter === 'all' || t.status === statusFilter)
    .filter((t) =>
      search === '' ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.assignedTo?.name?.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="page animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800 }}>
            {isAdmin ? 'All Tasks' : 'My Tasks'}
          </h1>
          <p className="text-muted text-sm" style={{ marginTop: 4 }}>
            {filtered.length} task{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>
        {isAdmin && (
          <button id="create-task-btn" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> New Task
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card card-sm mb-4 flex gap-3 items-center" style={{ flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="form-input"
            style={{ paddingLeft: 32 }}
            placeholder="Search tasks or employees…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['all', ...STATUS_OPTIONS].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
            >
              {s === 'all' ? 'All' : s === 'inprogress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Task Table */}
      {loading ? (
        <div className="card">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 52, marginBottom: 8, borderRadius: 8 }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">📋</div>
          <div style={{ fontWeight: 600, fontSize: 16 }}>No tasks found</div>
          <p className="text-muted text-sm" style={{ marginTop: 4 }}>
            {isAdmin ? 'Create a task to get started.' : 'No tasks assigned to you yet.'}
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                {isAdmin && <th>Assigned To</th>}
                <th>Priority</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task) => (
                <tr key={task._id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{task.title}</div>
                    {task.description && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {task.description.slice(0, 60)}{task.description.length > 60 ? '…' : ''}
                      </div>
                    )}
                  </td>
                  {isAdmin && (
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="avatar" style={{ width: 26, height: 26, fontSize: 10 }}>
                          {task.assignedTo?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                        <span style={{ fontSize: 13 }}>{task.assignedTo?.name}</span>
                      </div>
                    </td>
                  )}
                  <td><PriorityBadge priority={task.priority} /></td>
                  <td>
                    <CustomSelect
                      value={task.status}
                      onChange={(val) => handleStatusChange(task._id, val)}
                      options={STATUS_OPTIONS.map(s => ({ 
                        value: s, 
                        label: s === 'inprogress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1) 
                      }))}
                      style={{ padding: '6px 10px', fontSize: 12, minWidth: 110 }}
                    />
                  </td>
                  <td style={{ fontSize: 13 }}>
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString('en-GB')
                      : <span className="text-muted">—</span>}
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-icon btn-sm" title="View Details" onClick={() => setViewTask(task)}>
                        <Eye size={13} />
                      </button>
                      {isAdmin && (
                        <>
                          <button className="btn btn-icon btn-sm" title="Edit" onClick={() => openEdit(task)}>
                            <Pencil size={13} />
                          </button>
                          <button className="btn btn-danger btn-sm" title="Delete" onClick={() => handleDelete(task._id)}>
                            <Trash2 size={13} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <Modal
          title={editTask ? 'Edit Task' : 'Create New Task'}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Task Title *</label>
              <input
                id="task-title"
                type="text"
                className="form-input"
                placeholder="e.g. Design landing page"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                id="task-description"
                className="form-input"
                rows={3}
                placeholder="Task details…"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {PRIORITY_OPTIONS.map((p) => {
                  const isSelected = form.priority === p;
                  const colors = {
                    low: 'var(--success)', 
                    medium: 'var(--warning)', 
                    high: 'var(--danger)'
                  };
                  const color = colors[p];
                  
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setForm({ ...form, priority: p })}
                      style={{
                        padding: '10px 0', borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${isSelected ? color : 'var(--border)'}`,
                        background: isSelected ? color : 'transparent',
                        color: isSelected ? '#fff' : 'var(--text-secondary)',
                        fontSize: 14, fontWeight: isSelected ? 600 : 500,
                        transition: 'all 0.2s ease', cursor: 'pointer'
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.target.style.borderColor = 'var(--border-hover)';
                          e.target.style.color = 'var(--text-primary)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.target.style.borderColor = 'var(--border)';
                          e.target.style.color = 'var(--text-secondary)';
                        }
                      }}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Assign To *</label>
                <CustomSelect
                  value={form.assignedTo}
                  onChange={(val) => setForm({ ...form, assignedTo: val })}
                  placeholder="Select employee"
                  options={users.map(u => ({ value: u._id, label: u.name }))}
                  searchable={true}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <CustomSelect
                  value={form.status}
                  onChange={(val) => setForm({ ...form, status: val })}
                  options={STATUS_OPTIONS.map(s => ({ 
                    value: s, 
                    label: s === 'inprogress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1) 
                  }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input
                  id="task-due"
                  type="date"
                  className="form-input"
                  value={form.dueDate}
                  onClick={(e) => { try { e.target.showPicker(); } catch {} }}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  style={{ cursor: 'pointer' }}
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-4">
              <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button id="task-submit" type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving…' : editTask ? 'Update Task' : 'Create Task'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* View Task Details Modal */}
      {viewTask && (
        <TaskDetailModal
          task={viewTask}
          isAdmin={isAdmin}
          onClose={() => setViewTask(null)}
          onEdit={() => {
            setViewTask(null);
            openEdit(viewTask);
          }}
          onDelete={(id) => {
            setViewTask(null);
            handleDelete(id);
          }}
          onStatusChange={async (id, newStatus) => {
            await handleStatusChange(id, newStatus);
            // Updating local state trick to reflect change inside modal without full refetch
            setViewTask({ ...viewTask, status: newStatus });
          }}
        />
      )}
    </div>
  );
};

export default Tasks;
