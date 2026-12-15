import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Share2 } from 'lucide-react';

export default function Verify() {
  const { verify } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => navigate('/login'), 2000);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    if (!code.trim() || code.trim().length !== 6) {
      setError('Enter the 6-digit verification code');
      return;
    }

    setLoading(true);
    try {
      await verify(email.trim(), code.trim());
      setSuccess(true);
    } catch (err) {
      setError(err.data?.error || err.response?.data?.error || err.message || 'Verification failed');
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
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-brown-dark tracking-tight">Verify Email</h1>
          <p className="text-xs text-brown-muted font-medium">
            Enter your 6-digit code to activate community borrowing privileges
          </p>
        </div>

        {success ? (
          <div className="p-4 bg-beige-50 border border-beige-light rounded-xl text-center text-xs text-brown-dark space-y-2">
            <p className="font-medium">Email verified successfully.</p>
            <p className="text-brown-muted">Redirecting you to sign in...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs text-brown-dark">
            {error && (
              <div className="p-3 bg-beige-50 border border-beige-light rounded-xl text-xs text-brown-dark">
                {error}
              </div>
            )}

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
              <label className="block text-xs font-medium text-brown-dark mb-1">Verification Code</label>
              <input
                type="text"
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="w-full border border-beige-light rounded-xl px-3.5 py-2.5 text-center font-mono text-sm tracking-widest text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-brown-rich hover:bg-brown-hover text-white rounded-xl font-medium text-xs shadow-subtle transition-colors"
            >
              {loading ? 'Verifying...' : 'Verify Email'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-beige-light text-center text-xs text-brown-muted">
          Need help?{' '}
          <Link to="/login" className="text-brown-dark font-medium underline underline-offset-2">
            Back to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
}
