import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PasswordStrength from '../components/PasswordStrength';
import { User, Mail, Phone, Lock, Share2 } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  /**
   * Validates and normalizes an Indian mobile number.
   * Accepts: +91 98765 43210, 919876543210, 09876543210, 9876543210
   * Returns normalized 10-digit string if valid, null otherwise.
   */
  const normalizeIndianPhone = (rawPhone) => {
    if (!rawPhone) return null;
    const stripped = String(rawPhone).trim().replace(/[\s\-\(\)\.]/g, '');
    let digits = '';

    if (stripped.startsWith('+91') && stripped.length === 13) {
      digits = stripped.slice(3);
    } else if (stripped.startsWith('91') && stripped.length === 12 && /^[6-9]/.test(stripped.slice(2))) {
      digits = stripped.slice(2);
    } else if (stripped.startsWith('0') && stripped.length === 11) {
      digits = stripped.slice(1);
    } else if (stripped.length === 10) {
      digits = stripped;
    }

    if (digits && /^[6-9]\d{9}$/.test(digits)) {
      return digits;
    }
    return null;
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2 || form.name.trim().length > 50) {
      errs.name = 'Name must be 2–50 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Enter a valid email address.';
    }

    // Mandatory Phone Number Validation
    const cleanPhone = form.phone.trim();
    if (!cleanPhone) {
      errs.phone = 'Phone number is required.';
    } else {
      const normalized = normalizeIndianPhone(cleanPhone);
      if (!normalized) {
        errs.phone = 'Please enter a valid 10-digit Indian mobile number (e.g. 98765 43210 or +91 9876543210).';
      }
    }

    if (form.password.length < 8) {
      errs.password = 'Password must be at least 8 characters.';
    } else if (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      errs.password = 'Needs uppercase, lowercase, and a number.';
    }
    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    const normalizedPhone = normalizeIndianPhone(form.phone.trim());
    if (!normalizedPhone) {
      setErrors((prev) => ({ ...prev, phone: 'Please enter a valid 10-digit Indian mobile number.' }));
      return;
    }

    setLoading(true);
    try {
      const data = await register(form.name.trim(), form.email.trim(), normalizedPhone, form.password);
      setVerificationCode(data.verificationCode || data.verification_code || '');
    } catch (err) {
      setServerError(err.data?.error || err.response?.data?.error || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (verificationCode) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm bg-white rounded-3xl shadow-card border-2 border-beige-light p-8 sm:p-10 space-y-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-brown-rich text-white flex items-center justify-center mx-auto shadow-subtle border border-brown-hover">
            <Share2 className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-display font-bold text-brown-dark tracking-tight">Account Created</h2>
          <p className="text-xs text-brown-muted leading-relaxed font-medium">
            Your community verification code is:
          </p>

          <div className="p-4 bg-beige-50 border-2 border-beige-light rounded-2xl">
            <span className="font-mono text-2xl font-bold tracking-widest text-brown-dark">
              {verificationCode}
            </span>
          </div>

          <button
            onClick={() => navigate(`/verify?email=${encodeURIComponent(form.email)}`)}
            className="w-full py-3.5 bg-brown-rich hover:bg-brown-hover text-white rounded-xl text-xs font-bold shadow-subtle transition-colors"
          >
            Enter Verification Code
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-card border-2 border-beige-light p-8 sm:p-10 space-y-6">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brown-rich text-white flex items-center justify-center mx-auto mb-3 shadow-subtle border border-brown-hover">
            <Share2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-brown-dark tracking-tight">Join ShareHub</h1>
          <p className="text-xs sm:text-sm text-brown-muted font-normal">Borrow and share equipment with verified neighbors</p>
        </div>

        {serverError && (
          <div className="p-3.5 bg-[#FDF6F5] border border-[#E9C4BC] rounded-xl text-xs font-semibold text-[#8C3D2B]">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs text-brown-dark">
          <div>
            <label className="block text-xs font-bold text-brown-dark mb-1.5">Full Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="e.g. Jane Sharma"
              className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs text-brown-dark font-medium bg-white focus:border-brown-rich focus:outline-hidden"
            />
            {errors.name && <p className="text-[11px] font-semibold text-[#8C3D2B] mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-brown-dark mb-1.5">Email Address *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="jane@example.com"
              className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs text-brown-dark font-medium bg-white focus:border-brown-rich focus:outline-hidden"
            />
            {errors.email && <p className="text-[11px] font-semibold text-[#8C3D2B] mt-1">{errors.email}</p>}
          </div>

          {/* Mandatory Phone Number with Indian validation */}
          <div>
            <label className="block text-xs font-bold text-brown-dark mb-1.5">Phone Number *</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="e.g. 98765 43210 or +91 9876543210"
              className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs text-brown-dark font-medium bg-white focus:border-brown-rich focus:outline-hidden"
            />
            <p className="text-[10px] text-brown-muted mt-1">
              Required for offline handover coordination and verified security audits.
            </p>
            {errors.phone && <p className="text-[11px] font-semibold text-[#8C3D2B] mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-brown-dark mb-1.5">Password *</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="••••••••"
              className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden font-medium"
            />
            <PasswordStrength password={form.password} />
            {errors.password && <p className="text-[11px] font-semibold text-[#8C3D2B] mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-brown-dark mb-1.5">Confirm Password *</label>
            <input
              type="password"
              required
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              placeholder="••••••••"
              className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden font-medium"
            />
            {errors.confirmPassword && (
              <p className="text-[11px] font-semibold text-[#8C3D2B] mt-1">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-brown-rich hover:bg-brown-hover text-white rounded-xl font-bold text-xs shadow-card transition-all hover:scale-[1.01] active:scale-[0.99] pt-3.5 border border-brown-hover"
          >
            {loading ? 'Creating Community Account...' : 'Join Community'}
          </button>
        </form>

        <div className="pt-4 border-t border-beige-light text-center text-xs text-brown-muted font-medium">
          Already a community member?{' '}
          <Link to="/login" className="text-brown-dark font-bold underline underline-offset-2 hover:text-brown-rich">
            Sign in
          </Link>
        </div>

      </div>
    </div>
  );
}
