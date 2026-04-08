import React, { useState, useEffect } from 'react';
import api from '../api';

export default function GridViewPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [sortField, setSortField] = useState('date');
  const [sortOrder, setSortOrder] = useState(-1);
  const [page, setPage] = useState(1);
  const ROWS_PER_PAGE = 25;

  useEffect(() => { fetchAllData(); }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      // Parallel fetch across permitted modules
      const [cusRes, loanRes, shareRes, savRes, tdRes, vouRes] = await Promise.allSettled([
        api.get('/customers'), api.get('/loans'), api.get('/shares'),
        api.get('/savings'), api.get('/term-deposits'), api.get('/vouchers')
      ]);

      const merged = [];

      if (cusRes.status === 'fulfilled') {
        cusRes.value.data.data.forEach(c => merged.push({
          uid: `CUS-${c.id}`, module: 'Customer', name: c.name,
          amount: '-', date: new Date(c.created_at).getTime(), status: c.deleted_at ? 'Deleted' : 'Active'
        }));
      }
      if (loanRes.status === 'fulfilled') {
        loanRes.value.data.data.forEach(l => merged.push({
          uid: `LOAN-${l.id}`, module: 'Jewel Loan', name: l.customer_name,
          amount: l.loan_amount, date: new Date(l.created_at).getTime(), status: l.status
        }));
      }
      if (shareRes.status === 'fulfilled') {
        shareRes.value.data.data.forEach(s => merged.push({
          uid: `SA-${s.id}`, module: 'Share Account', name: s.customer_name,
          amount: s.share_amount, date: new Date(s.opened_date).getTime(), status: s.status
        }));
      }
      if (savRes.status === 'fulfilled') {
        savRes.value.data.data.forEach(s => merged.push({
          uid: `SAV-${s.account_no}`, module: 'Savings', name: s.customer_name,
          amount: s.balance, date: new Date().getTime(), status: s.status
        }));
      }
      if (tdRes.status === 'fulfilled') {
        tdRes.value.data.data.forEach(t => merged.push({
          uid: `FD-${t.id}`, module: 'Term Deposit', name: t.customer_name,
          amount: t.amount, date: new Date(t.start_date).getTime(), status: t.status
        }));
      }
      if (vouRes.status === 'fulfilled') {
        vouRes.value.data.data.forEach(v => merged.push({
          uid: v.voucher_no, module: `Voucher (${v.type})`, name: v.creator_name,
          amount: v.amount, date: new Date(v.date).getTime(), status: 'Completed'
        }));
      }

      setData(merged);
    } catch (err) {
      console.error('Grid fetch error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) setSortOrder(sortOrder * -1);
    else { setSortField(field); setSortOrder(1); }
  };

  const filteredData = data.filter(r => 
    r.uid.toLowerCase().includes(filter.toLowerCase()) ||
    r.module.toLowerCase().includes(filter.toLowerCase()) ||
    r.name?.toLowerCase().includes(filter.toLowerCase()) ||
    String(r.amount).includes(filter)
  ).sort((a, b) => {
    if (a[sortField] < b[sortField]) return -1 * sortOrder;
    if (a[sortField] > b[sortField]) return 1 * sortOrder;
    return 0;
  });

  const totalPages = Math.ceil(filteredData.length / ROWS_PER_PAGE);
  const paginatedData = filteredData.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);

  const exportCSV = () => {
    const header = "UID,Module,Entity Name,Amount,Status,Date\n";
    const rows = filteredData.map(r => `${r.uid},${r.module},"${r.name||''}",${r.amount},${r.status},${new Date(r.date).toISOString()}`).join("\n");
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'Alagandra_GridExport.csv'; a.click();
  };

  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)' }}>Global Grid View</h1>
        <button onClick={exportCSV} className="btn btn-primary">Export CSV</button>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <input 
          type="text" 
          placeholder="Keyword filter (UID, Name, Module, Amount)..." 
          className="form-input" 
          style={{ width: '100%', maxWidth: '400px' }}
          value={filter}
          onChange={e => { setFilter(e.target.value); setPage(1); }}
        />
      </div>

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center' }}>Aggregating Data...</div>
      ) : (
        <div className="card" style={{ padding: 0, flex: 1, overflowY: 'auto' }}>
          <table className="table">
            <thead>
              <tr style={{ background: 'var(--primary-dark)', color: '#fff', cursor: 'pointer' }}>
                <th style={{ padding: '1rem' }} onClick={() => handleSort('uid')}>Reference UID</th>
                <th style={{ padding: '1rem' }} onClick={() => handleSort('module')}>Module Cluster</th>
                <th style={{ padding: '1rem' }} onClick={() => handleSort('name')}>Entity Name</th>
                <th style={{ padding: '1rem' }} onClick={() => handleSort('amount')}>Financial Volume (₹)</th>
                <th style={{ padding: '1rem' }} onClick={() => handleSort('status')}>Status</th>
                <th style={{ padding: '1rem' }} onClick={() => handleSort('date')}>Timestamp (Aggregated)</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, idx) => (
                <tr key={idx}>
                  <td style={{ padding: '1rem', fontWeight: 'bold' }}>{row.uid}</td>
                  <td style={{ padding: '1rem' }}>{row.module}</td>
                  <td style={{ padding: '1rem' }}>{row.name}</td>
                  <td style={{ padding: '1rem' }}>{row.amount !== '-' ? '₹' + row.amount : '-'}</td>
                  <td style={{ padding: '1rem' }}>{row.status}</td>
                  <td style={{ padding: '1rem' }}>{new Date(row.date).toLocaleString()}</td>
                </tr>
              ))}
              {paginatedData.length === 0 && <tr><td colSpan="6" style={{ padding: '1rem', textAlign: 'center' }}>No records matched filter criteria.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem' }}>
          <button className="btn btn-outline" disabled={page === 1} onClick={() => setPage(page-1)}>Prev</button>
          <span style={{ padding: '0.5rem' }}>Page {page} of {totalPages}</span>
          <button className="btn btn-outline" disabled={page === totalPages} onClick={() => setPage(page+1)}>Next</button>
        </div>
      )}
    </div>
  );
}
