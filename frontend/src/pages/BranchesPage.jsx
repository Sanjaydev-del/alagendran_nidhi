import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../contexts/AuthContext';
import { Edit2, Save, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import Loader from '../components/Loader';

export default function BranchesPage() {
    const { user } = useContext(AuthContext);
    const [branches, setBranches] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    
    // Edit tracking
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});

    // Create tracking
    const [showCreate, setShowCreate] = useState(false);
    const [createForm, setCreateForm] = useState({ name: '', address: '', phone: '', email: '', city: '', state: '' });

    useEffect(() => { fetchBranches(); }, []);

    const fetchBranches = async () => {
        try {
            setLoading(true);
            const res = await api.get('/branches');
            setBranches(res.data.data);
        } catch (err) {
            // Error mapped natively in api.js interceptor
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/branches', createForm);
            toast.success('Branch created successfully!');
            setShowCreate(false);
            setCreateForm({ name: '', address: '', phone: '', email: '', city: '', state: '' });
            fetchBranches();
        } catch (err) { }
        finally { setLoading(false); }
    };

    const handleEditSave = async (id) => {
        setLoading(true); 
        try {
            await api.put(\`/branches/\${id}\`, editForm);
            toast.success('Branch updated successfully!');
            setEditingId(null);
            fetchBranches();
        } catch (err) { } 
        finally { setLoading(false); }
    };

    const handleDelete = async (id) => {
        if(!window.confirm("Are you sure you want to deactivate (soft-delete) this branch?")) return;
        setLoading(true);
        try {
            await api.delete(\`/branches/\${id}\`);
            toast.success('Branch deleted!');
            fetchBranches();
        } catch (err) { }
        finally { setLoading(false); }
    };

    const toggleEdit = (branch) => {
        if (editingId === branch.id) {
            setEditingId(null);
        } else {
            setEditingId(branch.id);
            setEditForm({ ...branch });
        }
    };

    const isSuperAdmin = user?.role === 'superadmin';

    // Table Columns Configuration
    const columns = [
        { header: 'ID', accessor: 'id', sortable: true },
        { 
            header: 'Name', 
            accessor: 'name', 
            sortable: true,
            render: (row) => editingId === row.id ? (
                <input className="form-input" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} style={{ minWidth: '150px' }} />
            ) : row.name
        },
        { 
            header: 'City / State', 
            accessor: 'city', 
            sortable: true,
            render: (row) => editingId === row.id ? (
                <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                    <input className="form-input" placeholder="City" value={editForm.city} onChange={e => setEditForm({...editForm, city: e.target.value})} />
                    <input className="form-input" placeholder="State" value={editForm.state} onChange={e => setEditForm({...editForm, state: e.target.value})} />
                </div>
            ) : <>{row.city || 'N/A'}<br/>{row.state || 'N/A'}</>
        },
        { 
            header: 'Contact Vector', 
            accessor: 'phone', 
            sortable: false,
            render: (row) => editingId === row.id ? (
                <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                    <input className="form-input" placeholder="Phone" value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} />
                    <input className="form-input" placeholder="Email" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} />
                </div>
            ) : <><a href={\`tel:\${row.phone}\`}>{row.phone}</a><br/><a href={\`mailto:\${row.email}\`}>{row.email}</a></>
        },
        { 
            header: 'Status', 
            accessor: 'is_active', 
            sortable: true,
            render: (row) => editingId === row.id ? (
                <select className="form-input" value={editForm.is_active} onChange={e => setEditForm({...editForm, is_active: parseInt(e.target.value)})}>
                    <option value={1}>ACTIVE</option>
                    <option value={0}>INACTIVE</option>
                </select>
            ) : <span className={\`badge \${row.is_active ? 'badge-active' : 'badge-closed'}\`}>{row.is_active ? 'ACTIVE' : 'INACTIVE'}</span>
        }
    ];

    if (isSuperAdmin) {
        columns.push({
            header: 'Actions',
            Cell: true,
            render: (row) => editingId === row.id ? (
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button onClick={() => handleEditSave(row.id)} className="btn" style={{ padding: '0.5rem', background: '#22c55e', color: 'white' }} title="Save"><Save size={16} /></button>
                    <button onClick={() => toggleEdit(row)} className="btn btn-secondary" style={{ padding: '0.5rem' }} title="Cancel"><XCircle size={16} /></button>
                </div>
            ) : (
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button onClick={() => toggleEdit(row)} className="btn btn-primary" style={{ padding: '0.5rem', background: '#3b82f6', color: 'white' }}><Edit2 size={14} /> Edit</button>
                    <button onClick={() => handleDelete(row.id)} className="btn" style={{ padding: '0.5rem', background: '#ef4444', color: 'white' }}><XCircle size={14} /> Drop</button>
                </div>
            )
        });
    }

    return (
        <div style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                    Branch Management Directory
                </h1>
                {isSuperAdmin && (
                    <button onClick={() => setShowCreate(!showCreate)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
                        {showCreate ? 'Close Form' : 'Add New Branch'}
                    </button>
                )}
            </div>

            {loading && <Loader global />}

            {showCreate && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Create Branch</h2>
                    <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', alignItems: 'end' }}>
                        <div>
                            <label className="form-label">Branch Name *</label>
                            <input required type="text" className="form-input" value={createForm.name} onChange={e => setCreateForm({...createForm, name: e.target.value})} />
                        </div>
                        <div>
                            <label className="form-label">Phone *</label>
                            <input required type="tel" className="form-input" value={createForm.phone} onChange={e => setCreateForm({...createForm, phone: e.target.value})} />
                        </div>
                        <div>
                            <label className="form-label">Email Address *</label>
                            <input required type="email" className="form-input" value={createForm.email} onChange={e => setCreateForm({...createForm, email: e.target.value})} />
                        </div>
                        <div>
                            <label className="form-label">City</label>
                            <input type="text" className="form-input" value={createForm.city} onChange={e => setCreateForm({...createForm, city: e.target.value})} />
                        </div>
                        <div>
                            <label className="form-label">State</label>
                            <input type="text" className="form-input" value={createForm.state} onChange={e => setCreateForm({...createForm, state: e.target.value})} />
                        </div>
                        <div>
                            <label className="form-label">Address</label>
                            <input type="text" className="form-input" value={createForm.address} onChange={e => setCreateForm({...createForm, address: e.target.value})} />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ gridColumn: '1 / -1', padding: '0.75rem' }}>Submit New Branch Configuration</button>
                    </form>
                </div>
            )}

            <div className="card" style={{ padding: '1rem' }}>
                <DataTable data={branches} columns={columns} searchPlaceholder="Search branch configs..." />
            </div>
        </div>
    );
}
