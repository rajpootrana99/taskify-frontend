import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { LogIn, Eye, EyeOff, AlertCircle } from 'lucide-react';

const Login = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => {
    setError(''); // Clear error as soon as user starts retyping
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password. Please try again.';
      setError(msg);
    }
  };

  const hasError = Boolean(error);

  return (
    <div className="auth-page">
      <div className="auth-card animate-slideUp">
        <div className="auth-logo">

          <div>
            <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: '-0.5px', color: 'var(--text-primary)' }}>Taskify</div>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Performance Suite</div>
          </div>
        </div>

        <h1 className="auth-heading">Welcome back</h1>
        <p className="auth-sub">Sign in to manage tasks &amp; performance</p>

        {/* ── Inline error banner ── */}
        {hasError && (
          <div
            id="login-error-banner"
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '11px 14px',
              marginBottom: 18,
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: 8,
              animation: 'fadeIn 0.2s ease',
            }}
          >
            <AlertCircle size={16} style={{ color: '#f87171', flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: '#f87171', fontWeight: 500 }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              placeholder="you@agency.com"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              style={hasError ? { borderColor: 'rgba(239,68,68,0.6)' } : {}}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-password"
                type={showPwd ? 'text' : 'password'}
                className="form-input"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                style={hasError ? { borderColor: 'rgba(239,68,68,0.6)' } : {}}
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                style={{
                  position: 'absolute', right: 12, top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-muted)',
                  background: 'none', border: 'none', cursor: 'pointer',
                }}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary w-full"
            style={{ marginTop: 8, height: 44 }}
            disabled={loading}
          >
            {loading ? 'Signing in…' : (
              <><LogIn size={16} /> Sign In</>
            )}
          </button>
        </form>

        <p className="text-sm text-muted" style={{ marginTop: 20, textAlign: 'center' }}>
          Don't have an account?{' '}
          <Link to="/register" className="text-accent" style={{ fontWeight: 600 }}>
            Register here
          </Link>
        </p>

        {/* Demo hint */}
        <div style={{
          marginTop: 20, padding: '10px 14px',
          background: 'rgba(108,99,255,0.08)', borderRadius: 8,
          border: '1px solid rgba(108,99,255,0.2)',
          fontSize: 12, color: 'var(--text-secondary)',
        }}>
          💡 <strong>Demo:</strong> Register an admin account first, then create employee accounts to test the full flow.
        </div>
      </div>
    </div>
  );
};

export default Login;

