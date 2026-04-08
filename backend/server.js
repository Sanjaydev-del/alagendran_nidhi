const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// CORS config
const corsOptions = {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
};

app.use(cors(corsOptions));

app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/loans', require('./routes/loanRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/shares', require('./routes/shareRoutes'));
app.use('/api/savings', require('./routes/savingsRoutes'));
app.use('/api/term-deposits', require('./routes/termDepositRoutes'));
app.use('/api/vouchers', require('./routes/voucherRoutes'));
app.use('/api/jl-referrals', require('./routes/jlReferralRoutes'));
app.use('/api/jl-transactions', require('./routes/jlTransactionRoutes'));
app.use('/api/deposit-loans', require('./routes/depositLoanRoutes'));
app.use('/api/property-loans', require('./routes/propertyLoanRoutes'));
app.use('/api/ol-transactions', require('./routes/olTransactionRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/branches', require('./routes/branchRoutes'));


// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
