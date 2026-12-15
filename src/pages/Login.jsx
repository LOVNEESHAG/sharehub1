import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Share2 } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsVerify, setNeedsVerify] = useState(false);

  const from = location.state?.from || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNeedsVerify(false);

    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    if (!password) {
      setError('Password is required');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      const status = err.status || err.response?.status;
      const msg = err.data?.error || err.response?.data?.error || err.message || 'Sign in failed';
      if (status === 403 || msg.toLowerCase().includes('verify')) {
        setNeedsVerify(true);
        setError('Your account is not verified yet. Please verify your email to log in.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-card border-2 border-beige-light p-8 sm:p-10 space-y-6">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brown-rich text-white flex items-center justify-center mx-auto mb-3 shadow-subtle border border-brown-hover">
            <Share2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-brown-dark tracking-tight">Member Sign In</h1>
          <p className="text-xs text-brown-muted font-medium">Access your neighborhood inventory and requests</p>
        </div>

        {error && (
          <div className="p-3 bg-beige-50 border border-beige-light rounded-xl text-xs text-brown-dark leading-relaxed">
            {error}
            {needsVerify && (
              <div className="mt-2">
                <Link
                  to={`/verify?email=${encodeURIComponent(email)}`}
                  className="font-medium text-brown-rich underline underline-offset-2"
                >
                  Verify your account now
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs text-brown-dark">
          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-beige-light rounded-xl px-3.5 py-2.5 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-beige-light rounded-xl px-3.5 py-2.5 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brown-muted hover:text-brown-dark"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-brown-rich hover:bg-brown-hover text-white rounded-xl font-medium text-xs shadow-subtle transition-colors pt-2.5"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => {
              setEmail('amit@example.com');
              setPassword('Test1234');
            }}
            className="w-full py-2 bg-beige-50 hover:bg-beige-100 border border-beige-light text-brown-dark rounded-xl text-xs font-medium transition-colors"
          >
            Quick Fill Demo Account (amit@example.com)
          </button>
        </form>

        <div className="pt-4 border-t border-beige-light text-center text-xs text-brown-muted">
          Don't have an account?{' '}
          <Link to="/register" className="text-brown-dark font-medium underline underline-offset-2 hover:text-brown-rich">
            Join community
          </Link>
        </div>

      </div>
    </div>
  );
}
