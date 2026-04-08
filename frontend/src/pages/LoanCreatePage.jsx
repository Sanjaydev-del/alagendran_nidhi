import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function LoanCreatePage() {
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [items, setItems] = useState([]);
  
  // New State Format
  const [form, setForm] = useState({
    customerId: '',
    schemeType: 'New Best Loan-916',
    groupId: '',
    accountNumber: '',
    accountStatus: 'A-Active',
    accOpenDate: '',
    interestRate: '1.5',
    limitMax: '0.00',
    limitGram: '0.00',
    jewelDescription: 'Ankle ware',
    penalRate: '3.0',
    grossWt1: '0.00',
    grossWt2: '1',
    staff: '',
    carot: '22',
    deduction: '',
    gram: '0.00',
  });

  const navigate = useNavigate();

  useEffect(() => {
    // Populate today's date
    const today = new Date().toISOString().split('T')[0];
    setForm(prev => ({ ...prev, accOpenDate: today }));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    setItems([...items, {
      description: form.jewelDescription,
      noOfItems: form.grossWt2, // Reusing field for items
      grossWt: form.grossWt1,
      deduction: form.deduction || '0',
      netWt: (parseFloat(form.grossWt1 || 0) * 0.92).toFixed(2)
    }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Normally would submit to backend, doing dummy success for now
    setMsg({ type: 'success', text: 'Jewel Account created successfully (UI Only).' });
    setTimeout(() => navigate('/loans'), 2000);
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary-dark)' }}>Jewel Account Maintenance</h1>
      </div>

      {msg.text && <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>{msg.text}</div>}

      <div className="card" style={{ padding: '1rem' }}>
        <form onSubmit={handleSubmit}>
          
          <div style={{ display: 'flex', gap: '2rem' }}>
            {/* LEFT COLUMN - MAIN FORM */}
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '150px 1fr', rowGap: '0.75rem', alignItems: 'center' }}>
              
              <label className="text-sm font-bold">Customer Id</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="text" name="customerId" value={form.customerId} onChange={handleChange} className="form-input" style={{ width: '150px', padding: '0.25rem' }} />
                <button type="button" className="btn text-white text-sm" style={{ backgroundColor: 'var(--success)', padding: '0.25rem 1rem' }}>Search</button>
              </div>

              <div></div>
              <div className="text-sm font-bold text-green">GQGPP5854M</div>

              <label className="text-sm font-bold">Customer</label>
              <textarea readOnly className="form-input text-sm" style={{ height: '60px', backgroundColor: '#f9fafb' }} value={"John Doe\n123 Main St, Example City"} />

              <label className="text-sm font-bold">Scheme Type</label>
              <select name="schemeType" value={form.schemeType} onChange={handleChange} className="form-input" style={{ padding: '0.25rem' }}>
                <option value="New Best Loan-916">New Best Loan-916</option>
                <option value="Standard">Standard</option>
              </select>

              <label className="text-sm font-bold">Group Id</label>
              <input type="text" name="groupId" value={form.groupId} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '200px' }} />

              <label className="text-sm font-bold text-danger">Account Number</label>
              <input type="text" name="accountNumber" value={form.accountNumber} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', borderColor: 'red' }} />

              <label className="text-sm font-bold">Account Status</label>
              <div style={{ display: 'flex', gap: '2rem' }}>
                <select name="accountStatus" value={form.accountStatus} onChange={handleChange} className="form-input" style={{ padding: '0.25rem' }}>
                  <option value="A-Active">A-Active</option>
                  <option value="Closed">Closed</option>
                </select>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <label className="text-sm font-bold" style={{ whiteSpace: 'nowrap' }}>Acc. Open Date</label>
                  <input type="date" name="accOpenDate" value={form.accOpenDate} onChange={handleChange} className="form-input" style={{ padding: '0.25rem' }} />
                </div>
              </div>

              <label className="text-sm font-bold">Interest Rate</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                <input type="number" step="0.01" name="interestRate" value={form.interestRate} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '100px' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <label className="text-sm font-bold text-danger" style={{ whiteSpace: 'nowrap' }}>Limit / Gram</label>
                  <input type="text" name="limitMax" value={form.limitMax} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '100px' }} />
                  <input type="text" name="limitGram" value={form.limitGram} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '100px' }} />
                </div>
              </div>

              <label className="text-sm font-bold mt-2">Jewel Description</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginTop: '0.5rem' }}>
                <select name="jewelDescription" value={form.jewelDescription} onChange={handleChange} className="form-input" style={{ padding: '0.25rem' }}>
                  <option value="Ankle ware">Ankle ware</option>
                  <option value="Bangle">Bangle</option>
                  <option value="Chain">Chain</option>
                </select>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <label className="text-sm font-bold">Penal Rate</label>
                  <input type="number" step="0.1" name="penalRate" value={form.penalRate} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '80px' }} />
                </div>
              </div>

              <label className="text-sm font-bold">Gross Wt</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <input type="number" name="grossWt1" value={form.grossWt1} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '100px' }} />
                <span className="font-bold">#</span>
                <input type="number" name="grossWt2" value={form.grossWt2} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '60px' }} />
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <label className="text-sm font-bold">Staff</label>
                  <input type="text" name="staff" value={form.staff} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '100px' }} />
                </div>
              </div>

              <label className="text-sm font-bold">Carot</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <input type="text" name="carot" value={form.carot} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '80px' }} />
                <label className="text-sm font-bold">Deduction</label>
                <select name="deduction" value={form.deduction} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '120px' }}>
                  <option value="">--Select--</option>
                  <option value="1">Type 1</option>
                </select>
                <label className="text-sm font-bold">Gram</label>
                <input type="text" name="gram" value={form.gram} onChange={handleChange} className="form-input" style={{ padding: '0.25rem', width: '80px' }} />
              </div>

              <div></div> {/* Empty column for alignment */}
              <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                <button type="button" onClick={handleAddItem} className="btn text-white text-sm" style={{ backgroundColor: 'var(--success)' }}>Add</button>
                <button type="button" className="btn btn-outline text-sm">Clear</button>
              </div>
            </div>

            {/* RIGHT COLUMN - CUSTOMER PHOTO */}
            <div style={{ width: '150px' }}>
              <div style={{ width: '150px', height: '150px', border: '1px dashed #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f9fafb' }}>
                <span className="text-gray text-xs">Customer Photo</span>
              </div>
            </div>
          </div>

          {/* TABLE */}
          <div style={{ marginTop: '2rem' }}>
            <table className="table" style={{ fontSize: '0.85rem' }}>
              <thead style={{ backgroundColor: 'var(--primary-dark)', color: '#fff' }}>
                <tr>
                  <th style={{ backgroundColor: 'var(--primary-dark)', padding: '0.5rem' }}>Description</th>
                  <th style={{ backgroundColor: 'var(--primary-dark)', padding: '0.5rem' }}>No of items</th>
                  <th style={{ backgroundColor: 'var(--primary-dark)', padding: '0.5rem' }}>Gross Wt</th>
                  <th style={{ backgroundColor: 'var(--primary-dark)', padding: '0.5rem' }}>Ded...</th>
                  <th style={{ backgroundColor: 'var(--primary-dark)', padding: '0.5rem' }}>Net...</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '1rem' }}>No items added yet.</td>
                  </tr>
                ) : (
                  items.map((item, idx) => (
                    <tr key={idx}>
                      <td>{item.description}</td>
                      <td>{item.noOfItems}</td>
                      <td>{item.grossWt}</td>
                      <td>{item.deduction}</td>
                      <td>{item.netWt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <button className="btn btn-primary" type="submit">Save Account</button>
            <button className="btn btn-outline" type="button" onClick={() => navigate('/loans')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
