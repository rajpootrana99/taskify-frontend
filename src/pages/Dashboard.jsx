import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI, logsAPI } from '../api/services';
import { CheckSquare, Clock, ListTodo, Users, TrendingUp, Award, Activity, ArrowRight } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Label,
} from 'recharts';
import toast from 'react-hot-toast';

// Design-system aligned colours
const STATUS_CONFIG = [
  { key: 'todo',       label: 'To Do',       color: '#8b85ff', bg: 'rgba(108,99,255,0.15)' },
  { key: 'inprogress', label: 'In Progress',  color: '#fbbf24', bg: 'rgba(245,158,11,0.15)'  },
  { key: 'completed',  label: 'Completed',    color: '#4ade80', bg: 'rgba(34,197,94,0.15)'   },
];

/* ── Custom tooltip for pie ── */
const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  const cfg = STATUS_CONFIG.find(s => s.label === name);
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border-hover)',
      borderRadius: 10, padding: '10px 14px', fontSize: 13,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: cfg?.color, display: 'inline-block' }} />
        <span style={{ color: 'var(--text-secondary)' }}>{name}</span>
        <span style={{ fontWeight: 700, color: cfg?.color, marginLeft: 4 }}>{value}</span>
      </div>
    </div>
  );
};

/* ── Custom tooltip for bar ── */
const BarTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border-hover)',
      borderRadius: 10, padding: '10px 14px', fontSize: 13,
    }}>
      <div style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{payload[0]?.payload?.name}</div>
      <div style={{ fontWeight: 700, color: 'var(--accent-light)' }}>{payload[0]?.value}% Completion</div>
    </div>
  );
};

/* ── Custom legend below pie ── */
const PieLegend = ({ data, total }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
    {data.map((item, i) => {
      const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
      const cfg = STATUS_CONFIG[i];
      return (
        <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: cfg.color, flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: cfg.color, width: 20, textAlign: 'right' }}>{item.value}</span>
          <div style={{ flex: 1, maxWidth: 80, height: 4, background: 'var(--bg-primary)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, background: cfg.color, borderRadius: 99, transition: 'width 0.8s ease' }} />
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', width: 30, textAlign: 'right', flexShrink: 0 }}>{pct}%</span>
        </div>
      );
    })}
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [stats, setStats] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const requests = [
          isAdmin ? dashboardAPI.adminStats() : dashboardAPI.myStats(),
          isAdmin ? logsAPI.recent(6) : Promise.resolve({ data: { logs: [] } }),
        ];
        const [statsRes, logsRes] = await Promise.all(requests);
        setStats(statsRes.data);
        setRecentLogs(logsRes.data.logs || []);
      } catch {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isAdmin]);

  if (loading) return (
    <div className="page animate-fadeIn">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 }}>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 88, borderRadius: 12 }} />
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {[...Array(2)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 280, borderRadius: 12 }} />
        ))}
      </div>
    </div>
  );

  const total = isAdmin ? (stats?.totalTasks || 0) : (stats?.total || 0);

  const statusData = [
    { name: 'To Do',       value: stats?.byStatus?.todo       || 0 },
    { name: 'In Progress', value: stats?.byStatus?.inprogress || 0 },
    { name: 'Completed',   value: stats?.byStatus?.completed  || 0 },
  ];

  // If all zero, show placeholder slice so the ring is visible
  const pieData = total === 0
    ? [{ name: 'No Tasks', value: 1 }]
    : statusData;

  return (
    <div className="page animate-fadeIn">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800 }}>
            {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
          </h1>
          <p className="text-muted text-sm" style={{ marginTop: 4 }}>
            {isAdmin ? 'Overview of all tasks and employee performance' : 'Your personal task progress'}
          </p>
        </div>
        <div style={{
          padding: '8px 16px', background: 'rgba(108,99,255,0.1)',
          border: '1px solid rgba(108,99,255,0.3)', borderRadius: 8,
          fontSize: 13, color: 'var(--accent-light)', fontWeight: 600,
        }}>
          {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid-4 mb-6">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(108,99,255,0.15)' }}>
            <ListTodo size={22} style={{ color: 'var(--accent-light)' }} />
          </div>
          <div>
            <div className="stat-value">{total}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>
            <Clock size={22} style={{ color: '#fbbf24' }} />
          </div>
          <div>
            <div className="stat-value">{stats?.byStatus?.inprogress || 0}</div>
            <div className="stat-label">In Progress</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(34,197,94,0.15)' }}>
            <CheckSquare size={22} style={{ color: '#4ade80' }} />
          </div>
          <div>
            <div className="stat-value">{stats?.byStatus?.completed || 0}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>

        {isAdmin ? (
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(59,130,246,0.15)' }}>
              <Users size={22} style={{ color: '#60a5fa' }} />
            </div>
            <div>
              <div className="stat-value">{stats?.totalUsers || 0}</div>
              <div className="stat-label">Employees</div>
            </div>
          </div>
        ) : (
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(168,85,247,0.15)' }}>
              <TrendingUp size={22} style={{ color: '#c084fc' }} />
            </div>
            <div>
              <div className="stat-value">{stats?.completionRate || 0}%</div>
              <div className="stat-label">Completion Rate</div>
            </div>
          </div>
        )}
      </div>

      {/* ── Charts Row ── */}
      <div className="grid-2 mb-6">

        {/* Tasks by Status – redesigned donut */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <h3 style={{ fontWeight: 700, fontSize: 15 }}>Tasks by Status</h3>
            <span style={{
              fontSize: 11, fontWeight: 600, padding: '3px 9px',
              background: 'rgba(108,99,255,0.12)', color: 'var(--accent-light)',
              borderRadius: 99, border: '1px solid rgba(108,99,255,0.25)',
            }}>
              {total} total
            </span>
          </div>

          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={total === 0 ? [{ name: 'No Tasks', value: 1 }] : statusData}
                cx="50%" cy="50%"
                innerRadius={64} outerRadius={88}
                paddingAngle={total === 0 ? 0 : 3}
                dataKey="value"
                strokeWidth={0}
              >
                {(total === 0 ? [{ name: 'No Tasks', value: 1 }] : statusData).map((_, i) => (
                  <Cell
                    key={i}
                    fill={total === 0 ? 'var(--bg-card-hover)' : STATUS_CONFIG[i].color}
                    opacity={total === 0 ? 1 : (statusData[i].value === 0 ? 0.15 : 1)}
                  />
                ))}
                {/* Center label — Label inside Pie is the only correct Recharts API */}
                {total > 0 && (
                  <Label
                    position="center"
                    content={({ viewBox: vb }) => {
                      if (!vb) return null;
                      const { cx: x, cy: y } = vb;
                      return (
                        <g>
                          <text x={x} y={y - 8} textAnchor="middle"
                            fill="var(--text-primary)"
                            style={{ fontSize: 26, fontWeight: 800 }}>
                            {total}
                          </text>
                          <text x={x} y={y + 14} textAnchor="middle"
                            fill="var(--text-muted)"
                            style={{ fontSize: 12 }}>
                            Total Tasks
                          </text>
                        </g>
                      );
                    }}
                  />
                )}
              </Pie>
              <Tooltip content={<PieTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          {total === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, paddingBottom: 8 }}>
              No tasks yet — create one to see stats
            </div>
          ) : (
            <PieLegend data={statusData} total={total} />
          )}
        </div>

        {/* Recent Activity — right slot */}
        {isAdmin && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={16} style={{ color: 'var(--accent-light)' }} />
                Recent Activity
              </h3>
              <a href="/logs" style={{
                display: 'flex', alignItems: 'center', gap: 4,
                fontSize: 12, color: 'var(--accent-light)', fontWeight: 600,
              }}>
                View all <ArrowRight size={12} />
              </a>
            </div>

            {recentLogs.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 13 }}>
                <div style={{ fontSize: 32, opacity: 0.25 }}>📋</div>
                No activity recorded yet
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {recentLogs.map((log, i) => {
                  const ACTION_MAP = {
                    TASK_CREATED:    { icon: '✅', color: '#4ade80', bg: 'rgba(34,197,94,0.1)',   label: 'Created task' },
                    TASK_UPDATED:    { icon: '✏️', color: '#60a5fa', bg: 'rgba(59,130,246,0.1)',  label: 'Updated task' },
                    TASK_DELETED:    { icon: '🗑️', color: '#f87171', bg: 'rgba(239,68,68,0.1)',   label: 'Deleted task' },
                    STATUS_UPDATED:  { icon: '🔄', color: '#fbbf24', bg: 'rgba(245,158,11,0.1)', label: 'Changed status' },
                    USER_REGISTERED: { icon: '👤', color: '#c084fc', bg: 'rgba(168,85,247,0.1)', label: 'Registered' },
                    USER_LOGGED_IN:  { icon: '🔐', color: '#8b85ff', bg: 'rgba(108,99,255,0.1)', label: 'Logged in' },
                  };
                  const cfg = ACTION_MAP[log.action] || { icon: '⚡', color: 'var(--text-secondary)', bg: 'var(--bg-card)', label: log.action };
                  const initials = log.user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
                  const diff = Math.floor((Date.now() - new Date(log.createdAt)) / 1000);
                  const relTime = diff < 60 ? `${diff}s ago`
                    : diff < 3600 ? `${Math.floor(diff / 60)}m ago`
                    : diff < 86400 ? `${Math.floor(diff / 3600)}h ago`
                    : `${Math.floor(diff / 86400)}d ago`;

                  return (
                    <div key={log._id} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '10px 0',
                      borderBottom: i < recentLogs.length - 1 ? '1px solid var(--border)' : 'none',
                    }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                        background: cfg.bg, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: 14,
                      }}>
                        {cfg.icon}
                      </div>
                      <div style={{
                        width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                        background: 'linear-gradient(135deg, var(--accent), #9b59b6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 8, fontWeight: 700, color: 'white',
                      }}>
                        {initials}
                      </div>
                      <div style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 600, fontSize: 12, color: 'var(--text-primary)' }}>
                            {log.user?.name || 'Unknown'}
                          </span>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 99,
                            background: cfg.bg, color: cfg.color, flexShrink: 0,
                          }}>
                            {cfg.label}
                          </span>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2,
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {log.details}
                        </div>
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', flexShrink: 0 }}>
                        {relTime}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Employee progress ring (non-admin only) */}
        {!isAdmin && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
            <div style={{ position: 'relative', width: 140, height: 140 }}>
              <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="70" cy="70" r="54" fill="none" stroke="var(--bg-primary)" strokeWidth="12" />
                <circle cx="70" cy="70" r="54" fill="none"
                  stroke="var(--accent)" strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 54}`}
                  strokeDashoffset={`${2 * Math.PI * 54 * (1 - (stats?.completionRate || 0) / 100)}`}
                  style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: 26, fontWeight: 800 }}>{stats?.completionRate || 0}%</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Done</div>
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Your Progress</div>
              <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
                {[
                  { label: 'To Do',       val: stats?.byStatus?.todo,       color: '#8b85ff' },
                  { label: 'In Progress', val: stats?.byStatus?.inprogress, color: '#fbbf24' },
                  { label: 'Done',        val: stats?.byStatus?.completed,  color: '#4ade80' },
                ].map(item => (
                  <div key={item.label} style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: 18, color: item.color }}>{item.val || 0}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Employee Performance Table (Admin only) ── */}
      {isAdmin && stats?.employeeStats?.length > 0 && (
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={18} style={{ color: 'var(--accent-light)' }} /> Employee Performance
          </h3>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Total Tasks</th>
                  <th>Completed</th>
                  <th>Completion Rate</th>
                  <th>Progress</th>
                </tr>
              </thead>
              <tbody>
                {stats.employeeStats.map((emp) => {
                  const rateColor = emp.completionRate >= 70 ? '#4ade80' : emp.completionRate >= 40 ? '#fbbf24' : '#f87171';
                  return (
                    <tr key={emp.id}>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="avatar" style={{ width: 30, height: 30, fontSize: 11 }}>
                            {emp.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 13 }}>{emp.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{emp.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{emp.total}</td>
                      <td style={{ color: '#4ade80' }}>{emp.completed}</td>
                      <td>
                        <span style={{ fontWeight: 700, color: rateColor }}>{emp.completionRate}%</span>
                      </td>
                      <td style={{ width: 160 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ flex: 1, height: 6, background: 'var(--bg-primary)', borderRadius: 99, overflow: 'hidden' }}>
                            <div style={{
                              height: '100%', width: `${emp.completionRate}%`,
                              background: `linear-gradient(90deg, ${rateColor}aa, ${rateColor})`,
                              borderRadius: 99, transition: 'width 0.8s ease',
                            }} />
                          </div>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)', width: 28, textAlign: 'right' }}>
                            {emp.completionRate}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
