import { useEffect, useState, useCallback } from 'react';
import { logsAPI } from '../api/services';
import toast from 'react-hot-toast';
import { ScrollText, ChevronLeft, ChevronRight } from 'lucide-react';

const ACTION_COLORS = {
  TASK_CREATED: { color: '#4ade80', bg: 'rgba(34,197,94,0.1)', icon: '✅' },
  TASK_UPDATED: { color: '#60a5fa', bg: 'rgba(59,130,246,0.1)', icon: '✏️' },
  TASK_DELETED: { color: '#f87171', bg: 'rgba(239,68,68,0.1)', icon: '🗑️' },
  STATUS_UPDATED: { color: '#fbbf24', bg: 'rgba(245,158,11,0.1)', icon: '🔄' },
  USER_REGISTERED: { color: '#c084fc', bg: 'rgba(168,85,247,0.1)', icon: '👤' },
  USER_LOGGED_IN: { color: '#8b85ff', bg: 'rgba(108,99,255,0.1)', icon: '🔐' },
};

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await logsAPI.getAll(page);
      setLogs(data.logs);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load logs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(1); }, [load]);

  const formatTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const label = (action) => action.replace(/_/g, ' ');

  return (
    <div className="page animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800 }}>Activity Logs</h1>
          <p className="text-muted text-sm" style={{ marginTop: 4 }}>
            {pagination.total} events recorded
          </p>
        </div>
        <div className="flex items-center gap-2" style={{
          padding: '8px 16px', background: 'rgba(108,99,255,0.1)',
          border: '1px solid rgba(108,99,255,0.3)', borderRadius: 8,
          color: 'var(--accent-light)', fontSize: 13, fontWeight: 600,
        }}>
          <ScrollText size={14} /> Live Audit Trail
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 24 }}>
            {[...Array(8)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 62, marginBottom: 8, borderRadius: 8 }} />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📜</div>
            <div style={{ fontWeight: 600, fontSize: 16 }}>No activity yet</div>
            <p className="text-muted text-sm" style={{ marginTop: 4 }}>Actions will appear here as they happen.</p>
          </div>
        ) : (
          <div>
            {logs.map((log, i) => {
              const style = ACTION_COLORS[log.action] || { color: 'var(--text-secondary)', bg: 'var(--bg-card)', icon: '⚡' };
              const initials = log.user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || '?';
              return (
                <div
                  key={log._id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 20px',
                    borderBottom: i < logs.length - 1 ? '1px solid var(--border)' : 'none',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(108,99,255,0.04)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Action icon */}
                  <div style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: style.bg, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 16, flexShrink: 0,
                  }}>
                    {style.icon}
                  </div>

                  {/* Avatar */}
                  <div className="avatar" style={{ width: 28, height: 28, fontSize: 10, flexShrink: 0 }}>
                    {initials}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 13 }}>
                        {log.user?.name || 'Unknown'}
                      </span>
                      <span style={{
                        padding: '2px 8px', borderRadius: 99, fontSize: 10,
                        fontWeight: 700, background: style.bg, color: style.color,
                        letterSpacing: 0.3,
                      }}>
                        {label(log.action)}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {log.details}
                    </div>
                  </div>

                  {/* Timestamp */}
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0, textAlign: 'right' }}>
                    {formatTime(log.createdAt)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-muted text-sm">
            Page {pagination.page} of {pagination.pages}
          </span>
          <div className="flex gap-2">
            <button
              className="btn btn-secondary btn-sm"
              disabled={pagination.page <= 1}
              onClick={() => load(pagination.page - 1)}
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              className="btn btn-secondary btn-sm"
              disabled={pagination.page >= pagination.pages}
              onClick={() => load(pagination.page + 1)}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityLogs;
