import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api';

const AdminUserPage = () => {
  const { user, isSuperAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    role: 'user',
    branch_id: isSuperAdmin() ? '' : user.branch_id
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api.post('/users', form);
      setSuccess('User created successfully!');
      fetchUsers();
      setForm({ name: '', email: '', password: '', role: 'user', branch_id: isSuperAdmin() ? '' : user.branch_id });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user.');
    }
  };

  const deactivateUser = async (id) => {
    if(!window.confirm("Are you sure you want to deactivate this user?")) return;
    try {
       await api.delete(`/users/${id}`);
       alert("User deactivated");
       fetchUsers();
    } catch(err) {
       alert(err.response?.data?.message || "Failed to deactivate");
    }
  }

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        User Management
      </h1>

      <div className="card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Add New User</h2>
        
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label className="form-label">Full Name</label>
            <input required className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Email Address</label>
            <input type="email" required className="form-input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Password</label>
            <input type="password" required className="form-input" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
          </div>

          <div>
            <label className="form-label">Role</label>
            {isSuperAdmin() ? (
              <select className="form-input" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="superadmin">Super Admin</option>
              </select>
            ) : (
              <input value="User (Fixed)" disabled className="form-input" style={{ background: '#f5f5f5' }} />
            )}
          </div>

          <div>
            <label className="form-label">Branch</label>
            {isSuperAdmin() ? (
              <select required className="form-input" value={form.branch_id} onChange={e => setForm({...form, branch_id: e.target.value})}>
                <option value="">-- Select Branch --</option>
                <option value="1">211 - Kilpauk</option>
                <option value="2">212 - Anna Nagar</option>
              </select>
            ) : (
              <input value={`${user.branch_code} - ${user.branch_name}`} disabled className="form-input" style={{ background: '#f5f5f5' }} />
            )}
          </div>

          <div style={{ gridColumn: 'span 2', marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>Create User</button>
          </div>
        </form>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Email</th>
              <th style={{ padding: '1rem' }}>Role</th>
              <th style={{ padding: '1rem' }}>Branch</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td style={{ padding: '1rem' }}>{u.name}</td>
                <td style={{ padding: '1rem' }}>{u.email}</td>
                <td style={{ padding: '1rem' }}>
                  <span className={`badge ${u.role === 'superadmin' ? 'badge-closed' : 'badge-active'}`}>
                    {u.role.toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>{u.branch_code ? `${u.branch_code} - ${u.branch_name}` : 'All Branches'}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ color: u.is_active ? 'green' : 'red', fontWeight: 600 }}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={{ padding: '1rem', display: 'flex', gap: '1rem' }}>
                  {isSuperAdmin() && (
                    <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => deactivateUser(u.id)}>
                      Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && <tr><td colSpan="6" style={{ padding: '1rem', textAlign: 'center' }}>No users found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUserPage;
