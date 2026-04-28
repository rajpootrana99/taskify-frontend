const StatusBadge = ({ status }) => {
  const map = {
    todo: { label: 'To Do', cls: 'badge badge-todo' },
    inprogress: { label: 'In Progress', cls: 'badge badge-inprogress' },
    completed: { label: 'Completed', cls: 'badge badge-completed' },
  };
  const entry = map[status] || { label: status, cls: 'badge' };
  return <span className={entry.cls}>{entry.label}</span>;
};

export const PriorityBadge = ({ priority }) => {
  const map = {
    low: { label: 'Low', cls: 'badge badge-low' },
    medium: { label: 'Medium', cls: 'badge badge-medium' },
    high: { label: 'High', cls: 'badge badge-high' },
  };
  const entry = map[priority] || { label: priority, cls: 'badge' };
  return <span className={entry.cls}>{entry.label}</span>;
};

export const RoleBadge = ({ role }) => {
  const cls = role === 'admin' ? 'badge badge-admin' : 'badge badge-employee';
  return <span className={cls}>{role}</span>;
};

export default StatusBadge;
