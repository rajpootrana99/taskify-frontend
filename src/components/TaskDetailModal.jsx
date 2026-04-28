import { useState, useEffect } from 'react';
import { 
  X, Calendar, Clock, User, Shield, 
  Flag, Activity, Edit3, Trash2, CheckCircle2,
  AlertCircle, CircleDashed
} from 'lucide-react';
import { logsAPI } from '../api/services';
import { PriorityBadge } from './StatusBadge';

const TaskDetailModal = ({ task, onClose, onEdit, onDelete, isAdmin, onStatusChange }) => {
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);

  useEffect(() => {
    if (task) {
      logsAPI.getByTask(task._id).then(res => {
        setLogs(res.data.logs || []);
        setLoadingLogs(false);
      }).catch(err => {
        console.error(err);
        setLoadingLogs(false);
      });
    }
  }, [task]);

  if (!task) return null;

  const STATUS_OPTIONS = [
    { value: 'todo', label: 'To Do', icon: CircleDashed, color: 'var(--info)' },
    { value: 'inprogress', label: 'In Progress', icon: AlertCircle, color: 'var(--warning)' },
    { value: 'completed', label: 'Completed', icon: CheckCircle2, color: 'var(--success)' }
  ];

  return (
    <div className="modal-overlay" onClick={onClose} style={{ padding: '20px' }}>
      <div 
        className="modal-box animate-slideUp" 
        onClick={(e) => e.stopPropagation()}
        style={{ 
          maxWidth: '960px', 
          width: '100%', 
          display: 'flex', 
          padding: 0, 
          overflow: 'hidden',
          borderRadius: 'var(--radius-xl)'
        }}
      >
        {/* Left Column (Main Content) */}
        <div style={{ flex: 2, background: 'var(--bg-card)', padding: '40px', display: 'flex', flexDirection: 'column', maxHeight: '85vh', overflowY: 'auto' }}>
          
          {/* Header Area */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <div style={{ padding: '6px 12px', background: 'var(--bg-primary)', borderRadius: '99px', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Task Details
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                ID: #{task._id.slice(-6).toUpperCase()}
              </div>
            </div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, margin: '0 0 16px 0', color: 'var(--text-primary)', lineHeight: 1.3 }}>
              {task.title}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>
              {task.description || 'No description provided for this task.'}
            </p>
          </div>

          {/* Status Segmented Control */}
          <div style={{ marginBottom: '32px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
              <Activity size={16} /> Status
            </label>
            <div style={{ display: 'flex', background: 'var(--bg-primary)', padding: '6px', borderRadius: 'var(--radius-md)', gap: '6px' }}>
              {STATUS_OPTIONS.map(status => {
                const isSelected = task.status === status.value;
                const Icon = status.icon;
                return (
                  <button
                    key={status.value}
                    onClick={() => onStatusChange(task._id, status.value)}
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                      padding: '10px 16px', borderRadius: 'var(--radius-sm)', fontSize: '14px', fontWeight: 600,
                      background: isSelected ? 'var(--bg-card)' : 'transparent',
                      color: isSelected ? status.color : 'var(--text-secondary)',
                      boxShadow: isSelected ? 'var(--shadow-card)' : 'none',
                      border: 'none', cursor: 'pointer', transition: 'all 0.2s ease'
                    }}
                  >
                    <Icon size={16} />
                    {status.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Activity History */}
          <div style={{ flex: 1 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '20px' }}>
              <Clock size={16} /> Activity History
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative', paddingLeft: '8px' }}>
              {loadingLogs ? (
                <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading history...</div>
              ) : logs.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>No activity recorded yet.</div>
              ) : (
                logs.map((log, index) => {
                  const bgColors = {
                    TASK_CREATED: 'var(--success)',
                    TASK_UPDATED: 'var(--info)',
                    TASK_DELETED: 'var(--danger)',
                    STATUS_UPDATED: 'var(--warning)'
                  };
                  const color = bgColors[log.action] || 'var(--accent)';

                  return (
                    <div key={log._id} style={{ display: 'flex', gap: '16px', position: 'relative' }}>
                      {/* Timeline line */}
                      {index !== logs.length - 1 && (
                         <div style={{ position: 'absolute', left: '5px', top: '24px', bottom: '-20px', width: '2px', background: 'var(--border)' }} />
                      )}
                      {/* Bullet */}
                      <div style={{ 
                        width: '12px', height: '12px', borderRadius: '50%', background: color, 
                        flexShrink: 0, marginTop: '5px', outline: '4px solid var(--bg-card)', zIndex: 1 
                      }} />
                      
                      <div style={{ fontSize: '14px', flex: 1 }}>
                        <div style={{ color: 'var(--text-primary)', background: 'var(--bg-primary)', padding: '12px 16px', borderRadius: 'var(--radius-md)' }}>
                          <span style={{ fontWeight: 600 }}>{log.user?.name || 'System'}</span>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {log.action === 'TASK_CREATED' && ' created this task'}
                            {log.action === 'TASK_UPDATED' && ' updated task details'}
                            {log.action === 'STATUS_UPDATED' && ` changed status to `}
                            {log.action === 'STATUS_UPDATED' && <span style={{ fontWeight: 600, color }}>{task.status}</span>}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px', marginLeft: '4px' }}>
                          {new Date(log.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column (Sidebar) */}
        <div style={{ 
          flex: 1, 
          background: 'var(--bg-primary)', 
          borderLeft: '1px solid var(--border)', 
          padding: '32px', 
          display: 'flex', 
          flexDirection: 'column'
        }}>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
            <button 
              className="btn-icon" 
              onClick={onClose} 
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '50%' }}
            >
              <X size={18} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Assignee */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <User size={14} /> Assignee
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-card)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                <div className="avatar" style={{ width: 40, height: 40, fontSize: 14, background: 'var(--accent)', color: 'white' }}>
                  {task.assignedTo?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{task.assignedTo?.name}</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{task.assignedTo?.email}</span>
                </div>
              </div>
            </div>

            {/* Assigned By */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <Shield size={14} /> Assigned By
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="avatar" style={{ width: 32, height: 32, fontSize: 12, background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}>
                  {task.createdBy?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'AU'}
                </div>
                <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)' }}>{task.createdBy?.name || 'Admin User'}</span>
              </div>
            </div>

            <div style={{ height: '1px', background: 'var(--border)', margin: '4px 0' }} />

            {/* Meta Information */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Flag size={14} /> Priority
                </span>
                <PriorityBadge priority={task.priority} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={14} /> Due Date
                </span>
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No due date'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} /> Created
                </span>
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                  {new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
            </div>

            {/* Actions */}
            {isAdmin && (
              <div style={{ marginTop: 'auto', paddingTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button 
                  onClick={onEdit}
                  className="btn"
                  style={{ 
                    width: '100%', padding: '12px', background: 'var(--bg-card)', border: '1px solid var(--accent)', 
                    color: 'var(--accent)', borderRadius: 'var(--radius-sm)', fontWeight: 600, 
                    display: 'flex', justifyContent: 'center', gap: '8px', cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-glow)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}
                >
                  <Edit3 size={16} /> Edit Task
                </button>
                <button 
                  onClick={() => onDelete(task._id)}
                  className="btn"
                  style={{ 
                    width: '100%', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', 
                    color: 'var(--danger)', borderRadius: 'var(--radius-sm)', fontWeight: 600,
                    display: 'flex', justifyContent: 'center', gap: '8px', cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                >
                  <Trash2 size={16} /> Delete Task
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;
