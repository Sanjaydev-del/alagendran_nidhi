import React, { useContext, useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../contexts/AuthContext';
import Breadcrumbs from './Breadcrumbs';
import {
  LayoutDashboard, Users, PlusCircle, List, Receipt,
  XCircle, Package, Calculator, LogOut, ChevronLeft, ChevronRight, 
  Settings, PieChart, Banknote, TrendingUp, Link as LinkIcon, Bookmark, Building, Grid,
  Bell, UploadCloud, Triangle
} from 'lucide-react';

const sidebarMenus = [
  { label: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/dashboard', roles: ['superadmin', 'admin', 'user'], section: 'main' },
  { label: 'Customers', icon: <Users size={18} />, path: '/customers', roles: ['superadmin', 'admin', 'user'], section: 'main' },
  { label: 'Create Loan', icon: <PlusCircle size={18} />, path: '/loans/new', roles: ['superadmin', 'admin', 'user'], section: 'jewel' },
  { label: 'JL Stock', icon: <List size={18} />, path: '/loans', roles: ['superadmin', 'admin', 'user'], section: 'jewel' },
  { label: 'JL Referral Update', icon: <Users size={18} />, path: '/jl-referrals', roles: ['superadmin', 'admin', 'user'], section: 'jewel' },
  { label: 'JL EMI Receipt', icon: <Receipt size={18} />, path: '/emi', roles: ['superadmin', 'admin', 'user'], section: 'jewel' },
  { label: 'JL Transaction', icon: <Banknote size={18} />, path: '/jl-transactions', roles: ['superadmin', 'admin', 'user'], section: 'jewel' },
  { label: 'JL Fore Closure', icon: <XCircle size={18} />, path: '/foreclosure', roles: ['superadmin', 'admin'], section: 'jewel' },
  { label: 'JL Stock View', icon: <Package size={18} />, path: '/stock', roles: ['superadmin', 'admin', 'user'], section: 'jewel' },
  { label: 'JL Calculator', icon: <Calculator size={18} />, path: '/calculator', roles: ['superadmin', 'admin', 'user'], section: 'jewel' },
  { label: 'Deposit Loan', icon: <Banknote size={18} />, path: '/deposit-loans', roles: ['superadmin', 'admin'], section: 'jewel' },
  { label: 'Property Loan', icon: <Building size={18} />, path: '/property-loans', roles: ['superadmin', 'admin'], section: 'jewel' },
  { label: 'OL Transaction', icon: <LinkIcon size={18} />, path: '/ol-transactions', roles: ['superadmin', 'admin', 'user'], section: 'jewel' },
  { label: 'JL Reports', icon: <PieChart size={18} />, path: '/jl-reports', roles: ['superadmin', 'admin'], section: 'jewel' },
  { label: 'Branches', icon: <Building size={18} />, path: '/branches', roles: ['superadmin', 'admin'], section: 'admin' },
  { label: 'User Admin', icon: <Building size={18} />, path: '/admin/users', roles: ['superadmin', 'admin'], section: 'admin' },
];

const horizontalNavItems = [
  { label: 'Settings', icon: <Settings size={18} />, path: '/settings' },
  { label: 'Customer', icon: <Users size={18} />, path: '/customers' },
  { label: 'Share', icon: <PieChart size={18} />, path: '/share' },
  { label: 'Savings', icon: <Banknote size={18} />, path: '/savings' },
  { label: 'Term Deposit', icon: <TrendingUp size={18} />, path: '/term-deposit' },
  { label: 'Loan', icon: <LinkIcon size={18} />, path: '/loans' },
  { label: 'Vouchers', icon: <Bookmark size={18} />, path: '/vouchers' },
  { label: 'Admin', icon: <Building size={18} />, path: '/admin/users' },
  { label: 'Grid view', icon: <Grid size={18} />, path: '/grid-view' },
];

export default function Layout() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [currentDate, setCurrentDate] = useState('');
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(localStorage.getItem('selected_branch') || 'all');

  useEffect(() => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    setCurrentDate(`${dd}/${mm}/${yyyy}`);

    api.get('/branches').then(res => {
        if(res.data?.success) setBranches(res.data.data);
    }).catch(err => console.error("Error fetching header branches:", err));
  }, []);

  const handleBranchChange = (e) => {
    const val = e.target.value;
    setSelectedBranch(val);
    localStorage.setItem('selected_branch', val);
    window.location.reload(); 
  };


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const visibleMenuItems = sidebarMenus.filter(item => item.roles.includes(user?.role || 'user'));
  const mainItems = visibleMenuItems.filter(item => item.section === 'main');
  const jewelItems = visibleMenuItems.filter(item => item.section === 'jewel');
  const adminItems = visibleMenuItems.filter(item => item.section === 'admin');

  return (
    <div className="app-layout">
      {/* SIDEBAR */}
      <aside className="sidebar" style={{ width: collapsed ? '64px' : '260px' }}>
        <div className="sidebar-header" style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}>
          <Triangle fill="#fff" size={22} style={{ transform: 'rotate(180deg)' }} />
          {!collapsed && <span>AlagandraGold</span>}
        </div>
        <ul className="sidebar-menu" style={{ overflowY: 'auto', flex: 1, paddingBottom: '2rem' }}>
          {mainItems.map(item => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : ''}
                style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
          
          {!collapsed && jewelItems.length > 0 && (
            <li style={{ padding: '1rem 1.5rem 0.5rem', fontWeight: 'bold', fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>
              Jewel Loan
            </li>
          )}
          {jewelItems.map(item => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : ''}
                style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}

          {!collapsed && adminItems.length > 0 && (
            <li style={{ padding: '1rem 1.5rem 0.5rem', fontWeight: 'bold', fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>
              Management
            </li>
          )}
          {adminItems.map(item => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : ''}
                style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
        <div
          onClick={() => setCollapsed(!collapsed)}
          style={{
            padding: '1rem', cursor: 'pointer', color: 'rgba(255,255,255,0.7)',
            display: 'flex', justifyContent: collapsed ? 'center' : 'flex-end',
            borderTop: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="main-content">
        {/* HEADER */}
        <header className="top-navbar" style={{ backgroundColor: 'var(--primary)', color: 'var(--white)', borderBottom: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Triangle fill="#fff" size={28} />
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--white)', letterSpacing: '0.5px' }}>
                Alagendran Nidhi Ltd - 2.0
              </h2>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.8)', fontStyle: 'italic', marginTop: '-2px' }}>
                (Declared as "Nidhi" by The Government of India)
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button className="header-icon-btn" style={{ backgroundColor: '#FFD700', color: '#000' }}>
              <span className="text-xs font-bold px-1">0</span>
            </button>
            <button className="header-icon-btn" style={{ color: '#F97316' }}>
              <UploadCloud size={20} />
            </button>
            <button className="header-icon-btn" style={{ color: '#EF4444' }}>
              <Bell size={20} />
            </button>

            <select 
              style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid #fff', background: 'transparent', color: '#fff', fontSize: '0.85rem' }}
              value={selectedBranch}
              onChange={handleBranchChange}
              disabled={user?.role !== 'superadmin'}
            >
              {user?.role === 'superadmin' && <option value="all" style={{ color: '#000' }}>All Branches GLOBALLY</option>}
              {branches.map(b => (
                  <option key={b.id} value={b.id} style={{ color: '#000' }}>{b.id} - {b.name}</option>
              ))}
            </select>

            <div style={{ paddingLeft: '0.5rem', borderLeft: '1px solid rgba(255,255,255,0.3)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <span className="text-sm">User: <strong>{user?.username || 'Guest'}</strong></span>
              <span className="text-sm">Date: <strong>{currentDate}</strong></span>
              
              <button 
                onClick={handleLogout} 
                style={{ 
                  background: 'none', border: 'none', color: '#fff', textDecoration: 'underline', 
                  cursor: 'pointer', fontSize: '0.85rem', padding: 0 
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* TICKER BAR */}
        <div className="ticker-bar">
          <div className="ticker-content">
            ** 2025-26 ** 2025-26 ** 2025-26 ** 2025-26 ** 2025-26 ** 2025-26 ** 2025-26 ** 2025-26 ** 2025-26 ** 2025-26 ** 2025-26 ** 
          </div>
        </div>

        {/* HORIZONTAL NAV */}
        <div className="horizontal-nav">
          {horizontalNavItems.map((item, idx) => (
            <NavLink 
              to={item.path} 
              key={idx} 
              className={({ isActive }) => `horiz-nav-item ${isActive ? 'active' : ''}`}
              style={{ textDecoration: 'none' }}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>

        {/* PAGE CONTENT */}
        <main className="page-content">
          <Breadcrumbs />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
