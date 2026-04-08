import React, { useEffect, useState } from 'react';
import api from '../api';
import { UserPlus, Edit2, Trash2, Image } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import Loader from '../components/Loader';

const emptyForm = { name: '', phone: '', address: '', photo_url: '' };

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [searchQ, setSearchQ] = useState('');
  const [errors, setErrors] = useState({});

  const fetchCustomers = (q = '') => {
    const url = q
      ? `/customers/search?q=${encodeURIComponent(q)}`
      : '/customers';
    api.get(url).then(res => setCustomers(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchCustomers(); }, []);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    if (!/^\d{10}$/.test(form.phone.trim())) errs.phone = 'Enter valid 10-digit phone';
    if (!form.address.trim()) errs.address = 'Address is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (editId) {
        await api.put(\`/customers/\${editId}\`, form);
        toast.success('Customer updated successfully!');
      } else {
        await api.post('/customers', form);
        toast.success('Customer added successfully!');
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
      fetchCustomers();
    } catch (err) { }
    finally { setLoading(false); }
  };

  const handleEdit = (c) => {
    setForm({ name: c.name, phone: c.phone, address: c.address, photo_url: c.photo_url || '' });
    setEditId(c.id);
    setShowForm(true);
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer? All associated loans will also be deleted.')) return;
    setLoading(true);
    try {
      await api.delete(\`/customers/\${id}\`);
      toast.success('Customer deleted.');
      fetchCustomers();
    } catch (err) { }
    finally { setLoading(false); }
  };

  const columns = [
    { header: 'ID', accessor: 'id', sortable: true },
    { 
        header: 'Photo', 
        accessor: 'photo_url',
        render: (row) => row.photo_url ? (
            <img src={row.photo_url} alt={row.name} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
        ) : (
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                <Image size={16} />
            </div>
        )
    },
    { header: 'Name', accessor: 'name', sortable: true },
    { header: 'Phone', accessor: 'phone', sortable: true },
    { header: 'Address', accessor: 'address', sortable: true },
    { header: 'Joined', accessor: 'created_at', sortable: true, render: (row) => new Date(row.created_at).toLocaleDateString('en-IN') },
    {
        header: 'Actions',
        render: (row) => (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-outline" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={() => handleEdit(row)}>
                    <Edit2 size={14} /> Edit
                </button>
                <button className="btn btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={() => handleDelete(row.id)}>
                    <Trash2 size={14} /> Delete
                </button>
            </div>
        )
    }
  ];

  return (
    <div>
      <div className="page-header">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Customer Management</h1>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setForm(emptyForm); setEditId(null); setErrors({}); }}>
          <UserPlus size={16} /> Add Customer
        </button>
      </div>

      {msg.text && (
        <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`} style={{ marginBottom: '1rem' }}>
          {msg.text}
        </div>
      )}

      {showForm && (
        <div className="card">
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 600 }}>
            {editId ? 'Edit Customer' : 'Add New Customer'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Customer full name" />
                {errors.name && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input className="form-input" value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="10-digit phone" maxLength={10} />
                {errors.phone && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.phone}</span>}
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Address *</label>
                <textarea className="form-input" rows={2} value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Customer address" />
                {errors.address && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.address}</span>}
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Photo URL (optional)</label>
                <input className="form-input" value={form.photo_url}
                  onChange={e => setForm({ ...form, photo_url: e.target.value })} placeholder="https://..." />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button className="btn btn-primary" type="submit">{editId ? 'Update' : 'Save'} Customer</button>
              <button className="btn btn-outline" type="button" onClick={() => { setShowForm(false); setErrors({}); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading && <Loader global />}
      <div className="card" style={{ padding: '1rem' }}>
          <DataTable data={customers} columns={columns} searchPlaceholder="Search customers by name, phone, or address..." />
      </div>
    </div>
  );
}
