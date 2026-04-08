'use client';

import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginForm({ branches }: { branches: any[] }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.target);
    const result = await signIn('credentials', {
      user_id: formData.get('user_id'),
      password: formData.get('password'),
      branch_id: formData.get('branch_id'),
      redirect: true,
      callbackUrl: '/dashboard'
    });

    if (result?.error) {
      setError('Invalid credentials or unauthorized for this branch.');
      setLoading(false);
    }
  };

  return (
    <div style={{ background: 'white', padding: '3rem', borderRadius: '16px', boxShadow: '0 10px 40px -10px rgba(16,185,129,0.2)', width: '100%', maxWidth: '400px' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: '#064e3b', fontSize: '2rem', margin: '0 0 0.5rem 0' }}>Alagandra</h1>
        <p style={{ color: '#059669', fontSize: '0.9rem', margin: 0 }}>Banking & Jewel Loan System</p>
      </div>

      {error && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: '#334155', fontSize: '0.875rem', fontWeight: 500 }}>Select Branch</label>
          <select name="branch_id" required style={{ width: '100%', padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '8px', background: 'white', color: '#0f172a' }}>
            <option value="">-- Choose Branch --</option>
            {branches.map(b => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: '#334155', fontSize: '0.875rem', fontWeight: 500 }}>User ID</label>
          <input type="text" name="user_id" placeholder="e.g. ADM001" required style={{ width: '100%', padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box' }} />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: '#334155', fontSize: '0.875rem', fontWeight: 500 }}>Password</label>
          <input type="password" name="password" placeholder="••••••••" required style={{ width: '100%', padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box' }} />
        </div>

        <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.875rem', marginTop: '0.5rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer' }}>
          {loading ? 'Authenticating...' : 'Secure Login'}
        </button>
      </form>
    </div>
  );
}
