import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, CheckSquare, Users, ScrollText, LogOut, Zap, X
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const adminLinks = [
    { to: '/dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
    { to: '/tasks', icon: <CheckSquare size={16} />, label: 'Tasks' },
    { to: '/users', icon: <Users size={16} />, label: 'Employees' },
    { to: '/logs', icon: <ScrollText size={16} />, label: 'Activity Logs' },
  ];

  const employeeLinks = [
    { to: '/dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
    { to: '/tasks', icon: <CheckSquare size={16} />, label: 'My Tasks' },
  ];

  const links = user?.role === 'admin' ? adminLinks : employeeLinks;

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-logo">

        <div style={{ flex: 1 }}>
          <div className="sidebar-logo-text">Taskify</div>
          <div className="sidebar-logo-sub">Performance Suite</div>
        </div>
        
        {/* Mobile close button inside sidebar */}
        {onClose && (
          <button className="btn-icon mobile-close-btn" onClick={onClose} style={{ background: 'transparent', border: 'none' }}>
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="nav-section">
        <div className="nav-label">Menu</div>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-user">
        <div className="avatar">{initials}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, truncate: true, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
            {user?.name}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {user?.role}
          </div>
        </div>
        <button className="btn-icon btn" title="Logout" onClick={handleLogout}>
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
