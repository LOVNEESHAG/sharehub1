import React from 'react';

const checks = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'Contains uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'Contains lowercase letter', test: (p) => /[a-z]/.test(p) },
  { label: 'Contains a number', test: (p) => /[0-9]/.test(p) },
];

const strengthLabels = ['Weak', 'Fair', 'Strong', 'Very Strong'];

export default function PasswordStrength({ password }) {
  if (!password) return null;

  const passed = checks.filter((c) => c.test(password)).length;
  const idx = Math.max(0, passed - 1);

  return (
    <div className="mt-2 space-y-2">
      {/* Progress bar */}
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i <= idx && passed > 0 ? 'bg-brown-rich' : 'bg-beige-light'
            }`}
          />
        ))}
      </div>

      {/* Strength label */}
      <p className="text-[11px] font-medium text-brown-muted">
        Strength: <span className="text-brown-dark">{strengthLabels[idx]}</span>
      </p>
    </div>
  );
}
