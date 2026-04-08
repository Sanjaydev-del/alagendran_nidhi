'use client';

import { useState } from "react";
import { Search, Save, Trash2, Plus, Info } from "lucide-react";

export default function JewelAccountMaintenance() {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{msg: string, type: string} | null>(null);
  
  // Header Info
  const [customerInfo, setCustomerInfo] = useState<any>(null);
  
  // Payload State
  const [customerId, setCustomerId] = useState('');
  const [schemeType, setSchemeType] = useState('REGULAR');
  const [groupId, setGroupId] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [penalRate, setPenalRate] = useState('2.00');
  const [loanLimit, setLoanLimit] = useState('');
  
  // Deep Items State
  const [items, setItems] = useState<any[]>([
    { id: Date.now(), description: '', no_of_items: 1, gross_weight: '', deduction: '', carat: '' }
  ]);

  const showToast = (msg: string, type: string) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSearchCustomer = async () => {
    if(!customerId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/customers?id=${customerId}`);
      const data = await res.json();
      if(data.customer) {
        setCustomerInfo(data.customer);
        showToast('Customer matched securely!', 'success');
      } else {
        setCustomerInfo(null);
        showToast('No customer found by that ID', 'error');
      }
    } catch {
      showToast('API Communication Error', 'error');
    }
    setLoading(false);
  };

  const calculateNetWeigth = (gross: string, ded: string) => {
    const calc = parseFloat(gross || '0') - parseFloat(ded || '0');
    return calc > 0 ? calc.toFixed(2) : '0.00';
  };

  const handleUpdateItem = (id: number, field: string, value: string) => {
    setItems(items.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if(!customerInfo) return showToast('Please search and attach a customer first.', 'error');
    
    setLoading(true);
    try {
      showToast('Transmitting transaction to database...', 'success');
      
      const payload = {
        customerId,
        schemeType,
        groupId,
        interestRate,
        penalRate,
        loanLimit,
        items
      };

      const res = await fetch('/api/loans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        showToast(`Loan Successfully Created: ${data.loan_number}`, 'success');
        // Reset form
        setCustomerId(''); setCustomerInfo(null); setGroupId('');
        setItems([{ id: Date.now(), description: '', no_of_items: 1, gross_weight: '', deduction: '', carat: '' }]);
      } else {
        showToast(`Failed: ${data.error}`, 'error');
      }
    } catch {
      showToast('System validation error.', 'error');
    }
    setLoading(false);
  };

  // Grand Totals Computation
  const grandNetWeight = items.reduce((acc, i) => acc + parseFloat(calculateNetWeigth(i.gross_weight, i.deduction)), 0);
  const eligibleAmount = grandNetWeight * parseFloat(loanLimit || '0');

  return (
    <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
      {toast && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: toast.type === 'success' ? '#10b981' : '#ef4444', color: 'white', padding: '1rem', borderRadius: '8px', zIndex: 100, display: 'flex', alignItems: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
           {toast.msg}
        </div>
      )}

      <h3 style={{ color: '#064e3b', borderBottom: '2px solid #10b981', paddingBottom: '0.5rem', marginBottom: '2rem' }}>
        Jewel Account Maintenance
      </h3>

      <form onSubmit={handleSubmit}>
        {/* Core Attributes */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={labelStyle}>Customer Lookup ID</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="text" value={customerId} onChange={e => setCustomerId(e.target.value)} required placeholder="e.g. CUST-TEST-001" style={{...inputStyle, flex: 1}} />
              <button type="button" onClick={handleSearchCustomer} disabled={loading} style={{ background: '#10b981', color: 'white', border: 'none', padding: '0 1rem', borderRadius: '6px', cursor: 'pointer' }}>
                <Search size={18} />
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
             <label style={labelStyle}>Scheme Type</label>
             <select value={schemeType} onChange={e => setSchemeType(e.target.value)} required style={inputStyle}>
               <option value="REGULAR">Standard Jewel Loan</option>
               <option value="AGRICULTURE">Agricultural Subsidy JL</option>
             </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
             <label style={labelStyle}>Group ID (Optional)</label>
             <input type="text" value={groupId} onChange={e => setGroupId(e.target.value)} placeholder="e.g. GRP-101" style={inputStyle} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
             <label style={labelStyle}>Annual Interest Rate (%) <span style={{color: '#ef4444'}}>*</span></label>
             <input type="number" step="0.01" value={interestRate} onChange={e => setInterestRate(e.target.value)} required placeholder="12.5" style={inputStyle} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
             <label style={labelStyle}>Penal Rate (%)</label>
             <input type="number" step="0.01" value={penalRate} onChange={e => setPenalRate(e.target.value)} style={inputStyle} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
             <label style={labelStyle}>Loan Limit / Gram (₹) <span style={{color: '#ef4444'}}>*</span></label>
             <input type="number" step="1" value={loanLimit} onChange={e => setLoanLimit(e.target.value)} required placeholder="4200" style={inputStyle} />
          </div>
        </div>

        {/* Dynamic Details Preview */}
        {customerInfo ? (
          <div style={{ background: '#ecfdf5', border: '1px solid #34d399', padding: '1rem', borderRadius: '8px', marginBottom: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <img src={customerInfo.photo || 'https://via.placeholder.com/64'} alt="Avatar" style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0', color: '#064e3b' }}>{customerInfo.name}</h4>
              <p style={{ margin: 0, color: '#059669', fontSize: '0.875rem' }}>Verified Address: {customerInfo.address}</p>
            </div>
            <div style={{ marginLeft: 'auto', textAlign: 'right', color: '#047857' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>Calculated Eligibility:</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>₹{eligibleAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
            </div>
          </div>
        ) : (
          <div style={{ background: '#f8fafc', border: '1px dashed #cbd5e1', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', textAlign: 'center', color: '#64748b', fontSize: '0.875rem' }}>
             <Info size={16} style={{display: 'inline', marginBottom: '-3px', marginRight: '4px'}}/> Please attach a Customer ID to view their eligibility constraints.
          </div>
        )}

        {/* Dynamic Jewel Items Table */}
        <h4 style={{ color: '#0f172a', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Jewel Collaterals Array
          <button type="button" onClick={() => setItems([...items, {id: Date.now(), description: '', no_of_items: 1, gross_weight: '', deduction: '', carat: ''}])} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#0ea5e9', color: 'white', padding: '0.5rem 1rem', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '0.875rem' }}>
            <Plus size={16}/> Insert Appraisal Row
          </button>
        </h4>

        <div style={{ overflowX: 'auto', marginBottom: '2.5rem', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: '#f8fafc' }}>
              <tr>
                <th style={thStyle}>Jewel Description</th>
                <th style={thStyle}>Qty</th>
                <th style={thStyle}>Gross Wt. (g)</th>
                <th style={thStyle}>Deducted Wt. (g)</th>
                <th style={thStyle}>Computed Net Wt.</th>
                <th style={thStyle}>Carat Eqv. Val</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id} style={{ borderTop: '1px solid #e2e8f0' }}>
                  <td style={tdStyle}><input type="text" value={item.description} onChange={e=>handleUpdateItem(item.id, 'description', e.target.value)} style={tInputStyle} required placeholder="Necklace"/></td>
                  <td style={tdStyle}><input type="number" value={item.no_of_items} onChange={e=>handleUpdateItem(item.id, 'no_of_items', e.target.value)} style={tInputStyle} required min="1"/></td>
                  <td style={tdStyle}><input type="number" step="0.01" value={item.gross_weight} onChange={e=>handleUpdateItem(item.id, 'gross_weight', e.target.value)} style={tInputStyle} required placeholder="0.00" /></td>
                  <td style={tdStyle}><input type="number" step="0.01" value={item.deduction} onChange={e=>handleUpdateItem(item.id, 'deduction', e.target.value)} style={tInputStyle} required placeholder="0.00" /></td>
                  
                  {/* Read Only Auto-Calcs */}
                  <td style={tdStyle}>
                    <div style={{ padding: '0.5rem', color: '#047857', fontWeight: 600, background: '#ecfdf5', borderRadius: '4px', textAlign: 'center' }}>
                      {calculateNetWeigth(item.gross_weight, item.deduction)} g
                    </div>
                  </td>
                  
                  <td style={tdStyle}><input type="number" step="0.1" value={item.carat} onChange={e=>handleUpdateItem(item.id, 'carat', e.target.value)} style={tInputStyle} placeholder="Amt"/></td>
                  
                  <td style={{ ...tdStyle, textAlign: 'center' }}>
                    <button type="button" onClick={() => items.length > 1 && setItems(items.filter(i => i.id !== item.id))} disabled={items.length === 1} style={{ background: 'transparent', border: 'none', color: items.length === 1 ? '#cbd5e1' : '#ef4444', cursor: items.length === 1 ? 'not-allowed' : 'pointer' }}>
                      <Trash2 size={18}/>
                    </button>
                  </td>
                </tr>
              ))}
              {/* Grand Totals Footer */}
              <tr style={{ background: '#f1f5f9', fontWeight: 600 }}>
                <td colSpan={4} style={{...tdStyle, textAlign: 'right', color: '#475569'}}>Total Net Weight Processed:</td>
                <td style={{...tdStyle, textAlign: 'center', color: '#0f172a'}}>{grandNetWeight.toFixed(2)} g</td>
                <td colSpan={2}></td>
              </tr>
            </tbody>
          </table>
        </div>

        <button type="submit" disabled={loading} style={{ background: '#064e3b', color: 'white', padding: '1rem 3rem', borderRadius: '8px', border: 'none', fontSize: '1.1rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '0 auto', boxShadow: '0 4px 14px rgba(6,78,59,0.3)', transition: 'transform 0.2s' }}>
          <Save size={20} /> {loading ? 'Committing Transaction...' : 'Complete & Save Loan Account'}
        </button>
      </form>
    </div>
  );
}

const labelStyle = { fontSize: '0.85rem', fontWeight: 600, color: '#475569' };
const inputStyle = { padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none', minHeight: '42px', boxSizing: 'border-box' as 'border-box' };
const thStyle = { padding: '1rem', borderBottom: '2px solid #cbd5e1', fontSize: '0.85rem', color: '#475569', fontWeight: 600 };
const tdStyle = { padding: '1rem 0.5rem' };
const tInputStyle = { width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '4px', boxSizing: 'border-box' as 'border-box' };
