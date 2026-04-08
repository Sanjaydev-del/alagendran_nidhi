import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';

export default function SettingsPage() {
  const { user, isSuperAdmin, isAdmin } = useAuth();
  const [settings, setSettings] = useState([]);
  const [form, setForm] = useState({ key: '', value: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      setSettings(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      await api.post('/settings', form);
      setSuccess('Setting saved successfully!');
      setForm({ key: '', value: '' });
      fetchSettings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (id, newValue) => {
    try {
      await api.put(`/settings/${id}`, { value: newValue });
      alert('Setting updated');
      fetchSettings();
    } catch(err) {
      alert(err.response?.data?.message || 'Failed to update');
    }
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        System Settings
      </h1>
      
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {(isSuperAdmin() || isAdmin()) && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.25rem' }}>Add New Setting</h2>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1rem', alignItems: 'end' }}>
            <div>
              <label className="form-label">Key Name</label>
              <input required className="form-input" value={form.key} onChange={e => setForm({...form, key: e.target.value})} placeholder="e.g. DEFAULT_INTEREST_RATE" />
            </div>
            <div>
              <label className="form-label">Value</label>
              <input required className="form-input" value={form.value} onChange={e => setForm({...form, value: e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0.75rem 2rem' }}>
              {loading ? 'Saving...' : 'Save Configuration'}
            </button>
          </form>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Configuration Key</th>
              <th style={{ padding: '1rem' }}>Value</th>
              <th style={{ padding: '1rem' }}>Branch Constraint</th>
              <th style={{ padding: '1rem' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {settings.map(s => (
              <tr key={s.id}>
                <td style={{ padding: '1rem' }}>{s.id}</td>
                <td style={{ padding: '1rem', fontWeight: 600 }}>{s.key}</td>
                <td style={{ padding: '1rem' }}>
                  <input 
                    defaultValue={JSON.parse(s.value)} 
                    onBlur={(e) => {
                      if(e.target.value !== JSON.parse(s.value)) updateSetting(s.id, e.target.value);
                    }}
                    className="form-input" 
                    style={{ padding: '0.25rem', width: '100%' }}
                  />
                </td>
                <td style={{ padding: '1rem' }}>{s.branch_id ? `Branch ID: ${s.branch_id}` : 'Global System'}</td>
                <td style={{ padding: '1rem' }}>
                  <button className="btn btn-outline" style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>Edit on Blur</button>
                </td>
              </tr>
            ))}
            {settings.length === 0 && <tr><td colSpan="5" style={{ padding: '1rem', textAlign: 'center' }}>No configurations found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
