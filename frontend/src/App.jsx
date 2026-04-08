import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CustomersPage from './pages/CustomersPage';
import LoanCreatePage from './pages/LoanCreatePage';
import LoanListPage from './pages/LoanListPage';
import LoanDetailPage from './pages/LoanDetailPage';
import EMIReceiptPage from './pages/EMIReceiptPage';
import ForeclosurePage from './pages/ForeclosurePage';
import StockPage from './pages/StockPage';
import CalculatorPage from './pages/CalculatorPage';
import './index.css';

import ProtectedRoute from './components/ProtectedRoute';
import AdminUserPage from './pages/AdminUserPage';
import NotFoundPage from './pages/NotFoundPage';
import BranchesPage from './pages/BranchesPage';
import { Toaster } from 'react-hot-toast';

import SettingsPage from './pages/SettingsPage';
import ShareAccountsPage from './pages/ShareAccountsPage';
import SavingsAccountsPage from './pages/SavingsAccountsPage';
import TermDepositsPage from './pages/TermDepositsPage';
import VouchersPage from './pages/VouchersPage';
import GridViewPage from './pages/GridViewPage';
import JLReferralPage from './pages/JLReferralPage';
import JLTransactionPage from './pages/JLTransactionPage';
import DepositLoanPage from './pages/DepositLoanPage';
import PropertyLoanPage from './pages/PropertyLoanPage';
import OLTransactionPage from './pages/OLTransactionPage';
import JLReportsPage from './pages/JLReportsPage';

const AppRoutes = () => {
  const { user } = useContext(AuthContext);
  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'superadmin') return '/dashboard';
    if (user.role === 'admin') return '/dashboard';
    return '/dashboard';
  };

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={getDashboardPath()} /> : <LoginPage />} />
      <Route path="/" element={<Navigate to={user ? getDashboardPath() : '/login'} />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="customers" element={<ProtectedRoute><CustomersPage /></ProtectedRoute>} />
        <Route path="loans/new" element={<ProtectedRoute><LoanCreatePage /></ProtectedRoute>} />
        <Route path="loans" element={<ProtectedRoute><LoanListPage /></ProtectedRoute>} />
        <Route path="loans/:id" element={<ProtectedRoute><LoanDetailPage /></ProtectedRoute>} />
        <Route path="emi" element={<ProtectedRoute><EMIReceiptPage /></ProtectedRoute>} />
        <Route path="foreclosure" element={<ProtectedRoute><ForeclosurePage /></ProtectedRoute>} />
        <Route path="stock" element={<ProtectedRoute><StockPage /></ProtectedRoute>} />
        <Route path="calculator" element={<ProtectedRoute><CalculatorPage /></ProtectedRoute>} />
        
        <Route path="settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="share" element={<ProtectedRoute><ShareAccountsPage /></ProtectedRoute>} />
        <Route path="savings" element={<ProtectedRoute><SavingsAccountsPage /></ProtectedRoute>} />
        <Route path="term-deposit" element={<ProtectedRoute><TermDepositsPage /></ProtectedRoute>} />
        <Route path="vouchers" element={<ProtectedRoute><VouchersPage /></ProtectedRoute>} />
        <Route path="grid-view" element={<ProtectedRoute><GridViewPage /></ProtectedRoute>} />
        
        <Route path="jl-referrals" element={<ProtectedRoute><JLReferralPage /></ProtectedRoute>} />
        <Route path="jl-transactions" element={<ProtectedRoute><JLTransactionPage /></ProtectedRoute>} />
        <Route path="deposit-loans" element={<ProtectedRoute><DepositLoanPage /></ProtectedRoute>} />
        <Route path="property-loans" element={<ProtectedRoute><PropertyLoanPage /></ProtectedRoute>} />
        <Route path="ol-transactions" element={<ProtectedRoute><OLTransactionPage /></ProtectedRoute>} />
        <Route path="jl-reports" element={<ProtectedRoute><JLReportsPage /></ProtectedRoute>} />
        <Route path="admin/users" element={<ProtectedRoute allowedRoles={['superadmin', 'admin']}><AdminUserPage /></ProtectedRoute>} />
        <Route path="branches" element={<ProtectedRoute allowedRoles={['superadmin', 'admin']}><BranchesPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" toastOptions={{ duration: 4000, style: { background: '#333', color: '#fff' } }} />
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
