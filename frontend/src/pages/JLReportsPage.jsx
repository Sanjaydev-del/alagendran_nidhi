import React, { useState, useEffect } from 'react';
import api from '../api';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import Loader from '../components/Loader';

export default function JLReportsPage() {
  const [reportData, setReportData] = useState([]);
  const [form, setForm] = useState({ startDate: '', endDate: '' });
  const [loading, setLoading] = useState(false);

  const fetchReports = async (e) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const res = await api.get('/reports/jl', { params: form });
      setReportData(res.data.data);
    } catch (err) {
      // Automatic global interceptor captures generic errors nicely natively
    } finally { setLoading(false); }
  };

  useEffect(() => {
    // Initial fetch without date bounds
    fetchReports();
  }, []);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Alagandra Gold - Jewel Loans Compiled Ledger Report", 14, 15);
    
    if (form.startDate && form.endDate) {
        doc.setFontSize(10);
        doc.text(`Aggregation Filter Maps: ${form.startDate} to ${form.endDate}`, 14, 22);
    }

    const tableColumn = ["Loan Ref Number", "Profile Name", "Loan Valuation", "ROI Rate", "Status Vector"];
    const tableRows = [];

    reportData.forEach(loan => {
      const loanData = [
        `JL-${loan.id}`,
        loan.name,
        `Rs. ${loan.loan_amount}`,
        `${loan.interest_rate}%`,
        loan.status.toUpperCase()
      ];
      tableRows.push(loanData);
    });

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: form.startDate ? 25 : 20,
    });

    doc.save(`JL_ReportAggregatorMatrix_${new Date().getTime()}.pdf`);
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        Jewel Loan Structured Aggregation Visuals
      </h1>
      


      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Matrix Filters Mapping bounds</h2>
        <form onSubmit={fetchReports} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto auto', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Start Temporal Point Map</label>
            <input type="date" className="form-input" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} />
          </div>
          <div>
            <label className="form-label">End Temporal Point Map</label>
            <input type="date" className="form-input" value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0.75rem 1.5rem' }}>Compile Vectors</button>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" onClick={exportPDF} className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem' }} disabled={reportData.length === 0}>PDF Map</button>
            <button type="button" onClick={exportExcel} className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem', background: '#16a34a', color: 'white' }} disabled={reportData.length === 0}>Excel Map</button>
          </div>
        </form>
      </div>

      {loading && <Loader global />}

      <div className="card" style={{ padding: '1rem' }}>
        <DataTable data={reportData} columns={columns} searchPlaceholder="Search compiled dataset arrays..." />
      </div>
    </div>
  );
}
