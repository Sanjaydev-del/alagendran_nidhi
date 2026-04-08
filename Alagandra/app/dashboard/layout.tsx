'use client';

import { 
  Settings, Users, Share2, Wallet, 
  PiggyBank, Landmark, Tags, ShieldAlert,
  Repeat, ShieldClose, Receipt, Package, UserPlus, Calculator, LogOut, Menu
} from "lucide-react";
import { useState, useEffect } from "react";
import { signOut } from "next-auth/react";
import AdminDashboard from "./components/AdminDashboard";

export default function DashboardLayout({ children, session }: any) {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('JL Transaction');
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString());
  }, []);

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f8fafc', color: '#0f172a', fontFamily: 'inherit' }}>
      
      {/* Sidebar */}
      <div style={{ width: collapsed ? '80px' : '260px', background: '#064e3b', color: 'white', transition: 'width 0.3s', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', borderBottom: '1px solid #065f46' }}>
          {!collapsed && <span style={{ fontWeight: 700, fontSize: '1.25rem' }}>Alagandra</span>}
          <button onClick={() => setCollapsed(!collapsed)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
            <Menu size={20} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 0' }}>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#34d399', padding: collapsed ? '0' : '0 1.5rem', marginBottom: '0.5rem', textAlign: collapsed ? 'center' : 'left' }}>
            {!collapsed && 'Main Menu'}
          </div>
          <NavItem icon={<Settings size={20} />} label="Settings" collapsed={collapsed} />
          <NavItem icon={<Users size={20} />} label="Customer" collapsed={collapsed} />
          <NavItem icon={<Share2 size={20} />} label="Share" collapsed={collapsed} />
          <NavItem icon={<Wallet size={20} />} label="Savings" collapsed={collapsed} />
          <NavItem icon={<PiggyBank size={20} />} label="Term Deposit" collapsed={collapsed} />
          <NavItem icon={<Landmark size={20} />} label="Loan" collapsed={collapsed} />
          <NavItem icon={<Tags size={20} />} label="Vouchers" collapsed={collapsed} />
          <NavItem icon={<ShieldAlert size={20} />} label="Admin" collapsed={collapsed} />

          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#34d399', padding: collapsed ? '0' : '0 1.5rem', marginTop: '1.5rem', marginBottom: '0.5rem', textAlign: collapsed ? 'center' : 'left' }}>
            {!collapsed && 'Jewel Loan'}
          </div>
          <NavItem icon={<Repeat size={20} />} label="JL Transaction" collapsed={collapsed} />
          <NavItem icon={<ShieldClose size={20} />} label="JL Foreclosure" collapsed={collapsed} />
          <NavItem icon={<Receipt size={20} />} label="JL EMI Receipt" collapsed={collapsed} />
          <NavItem icon={<Package size={20} />} label="JL Stock" collapsed={collapsed} />
          <NavItem icon={<UserPlus size={20} />} label="JL Referral Update" collapsed={collapsed} />
          <NavItem icon={<Calculator size={20} />} label="JL Calculator" collapsed={collapsed} />
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {/* Header */}
        <header style={{ height: '70px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#064e3b' }}>Jewel Loan Management</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Alagandra System User</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{currentDate}</div>
            </div>
            <button onClick={() => signOut({ callbackUrl: '/login'})} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 500 }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
          {activeTab === 'JL Transaction' && children}
          {activeTab === 'Admin' && <AdminDashboard />}
          {activeTab !== 'JL Transaction' && activeTab !== 'Admin' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b' }}>
               <h2 style={{ color: '#0f172a', marginBottom: '0.5rem' }}>{activeTab}</h2>
               <p>This module is currently under construction and will be deployed in phase 2.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );

  function NavItem({ icon, label, collapsed }: any) {
    const isActive = activeTab === label;
    return (
      <div 
        onClick={() => setActiveTab(label)}
        style={{ 
          display: 'flex', alignItems: 'center', padding: collapsed ? '0.75rem' : '0.75rem 1.5rem', 
          cursor: 'pointer', transition: 'all 0.2s', justifyContent: collapsed ? 'center' : 'flex-start', 
          background: isActive ? '#047857' : 'transparent',
          borderLeft: isActive && !collapsed ? '4px solid #34d399' : '4px solid transparent',
          opacity: isActive ? 1 : 0.8
        }}
        onMouseEnter={(e: any) => { if(!isActive) e.currentTarget.style.background = '#065f46'; }}
        onMouseLeave={(e: any) => { if(!isActive) e.currentTarget.style.background = 'transparent'; }}
      >
        <div style={{ minWidth: '24px', display: 'flex', justifyContent: 'center', color: isActive ? '#34d399' : 'white' }}>{icon}</div>
        {!collapsed && <span style={{ marginLeft: '1rem', fontSize: '0.875rem', fontWeight: isActive ? 600 : 400 }}>{label}</span>}
      </div>
    );
  }
}

