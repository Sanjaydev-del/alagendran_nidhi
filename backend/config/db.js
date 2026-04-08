const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');

const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'alagandra.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('Database connection failed:', err.message);
    else console.log('SQLite database connected at:', dbPath);
});

db.run('PRAGMA foreign_keys = ON');

const dbAsync = {
    query: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            const isSelect = sql.trim().toLowerCase().startsWith('select');
            if (isSelect) {
                db.all(sql, params, (err, rows) => {
                    if (err) reject(err); else resolve([rows]);
                });
            } else {
                db.run(sql, params, function(err) {
                    if (err) reject(err); else resolve([{ insertId: this.lastID, changes: this.changes }]);
                });
            }
        });
    },
    run: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            db.run(sql, params, function(err) {
                if (err) reject(err); else resolve({ insertId: this.lastID, changes: this.changes });
            });
        });
    },
    get: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            db.get(sql, params, (err, row) => {
                if (err) reject(err); else resolve(row);
            });
        });
    }
};

async function initDatabase() {
    // 1. Branches table
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS branches (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(100) NOT NULL UNIQUE,
            address TEXT,
            phone VARCHAR(15),
            email VARCHAR(100) UNIQUE,
            city VARCHAR(50),
            state VARCHAR(50),
            is_active BOOLEAN DEFAULT 1,
            deleted_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Insert default branches
    const branchCount = await dbAsync.get('SELECT COUNT(*) as count FROM branches');
    if (branchCount.count === 0) {
        const dummyBranches = Array.from({ length: 25 }).map((_, i) => ({
            name: \`Branch \${i + 1} Center\`,
            address: \`\${i + 1} Main St, Business Hub\`,
            phone: \`9876543\${String(i).padStart(3, '0')}\`,
            email: \`branch\${i + 1}@alagandra.com\`,
            city: i < 10 ? 'Chennai' : (i < 20 ? 'Madurai' : 'Coimbatore'),
            state: 'Tamil Nadu'
        }));
        
        for (const b of dummyBranches) {
            await dbAsync.run(
                \`INSERT INTO branches (name, address, phone, email, city, state) VALUES (?, ?, ?, ?, ?, ?)\`,
                [b.name, b.address, b.phone, b.email, b.city, b.state]
            );
        }
    }

    // 2. Roles table
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS roles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(50) NOT NULL,
            level INTEGER NOT NULL,
            description TEXT
        )
    `);

    const roleCount = await dbAsync.get('SELECT COUNT(*) as count FROM roles');
    if (roleCount.count === 0) {
        await dbAsync.run("INSERT INTO roles (id, name, level, description) VALUES (1, 'superadmin', 1, 'Full system access across all branches')");
        await dbAsync.run("INSERT INTO roles (id, name, level, description) VALUES (2, 'admin', 2, 'Branch-level management access')");
        await dbAsync.run("INSERT INTO roles (id, name, level, description) VALUES (3, 'user', 3, 'Day-to-day operations only')");
    }

    // 3. Users table
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(100),
            email VARCHAR(100),
            password_hash TEXT NOT NULL,
            role_id INTEGER DEFAULT 3,
            branch_id INTEGER,
            is_active BOOLEAN DEFAULT 1,
            created_by INTEGER,
            last_login DATETIME,
            deleted_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (role_id) REFERENCES roles(id),
            FOREIGN KEY (branch_id) REFERENCES branches(id)
        )
    `);

    // Insert demo users
    const userCount = await dbAsync.get('SELECT COUNT(*) as count FROM users');
    if (userCount.count === 0) {
        const hash = bcrypt.hashSync('1234', 12);
        await dbAsync.run(
            'INSERT INTO users (name, email, password_hash, role_id, branch_id) VALUES (?, ?, ?, ?, ?)',
            ['System Admin', 'superadmin@alagandra.com', hash, 1, null]
        );
        await dbAsync.run(
            'INSERT INTO users (name, email, password_hash, role_id, branch_id) VALUES (?, ?, ?, ?, ?)',
            ['Branch Admin', 'admin@alagandra.com', hash, 2, 1]
        );
        await dbAsync.run(
            'INSERT INTO users (name, email, password_hash, role_id, branch_id) VALUES (?, ?, ?, ?, ?)',
            ['Staff User', 'user@alagandra.com', hash, 3, 1]
        );
    }

    // 4. Customers table
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT,
            address TEXT,
            photo_url TEXT,
            branch_id INTEGER NOT NULL DEFAULT 1,
            deleted_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (branch_id) REFERENCES branches(id)
        )
    `);

    // 5. Loans table
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS loans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            branch_id INTEGER NOT NULL DEFAULT 1,
            jewel_weight REAL,
            gold_rate_per_gram REAL,
            net_weight REAL,
            loan_amount REAL NOT NULL,
            interest_rate REAL DEFAULT 1.5,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            closed_at DATETIME,
            FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
            FOREIGN KEY (branch_id) REFERENCES branches(id)
        )
    `);

    // 6. Audit logs table
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            role VARCHAR(50),
            branch_id INTEGER,
            action VARCHAR(100),
            module VARCHAR(100),
            record_id INTEGER,
            old_values TEXT,
            new_values TEXT,
            ip_address VARCHAR(50),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // 7. Settings table
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            key VARCHAR(100) NOT NULL UNIQUE,
            value TEXT,
            branch_id INTEGER,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (branch_id) REFERENCES branches(id)
        )
    `);

    // 8. Share Accounts
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS share_accounts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            share_amount REAL DEFAULT 0,
            opened_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            status TEXT DEFAULT 'active',
            FOREIGN KEY (customer_id) REFERENCES customers(id)
        )
    `);

    // 9. Share Transactions
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS share_transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            account_id INTEGER NOT NULL,
            type VARCHAR(20) NOT NULL, -- 'deposit', 'withdrawal'
            amount REAL NOT NULL,
            date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (account_id) REFERENCES share_accounts(id)
        )
    `);

    // 10. Savings Accounts
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS savings_accounts (
            account_no VARCHAR(20) PRIMARY KEY,
            customer_id INTEGER NOT NULL,
            balance REAL DEFAULT 0,
            status TEXT DEFAULT 'active',
            FOREIGN KEY (customer_id) REFERENCES customers(id)
        )
    `);

    // 11. Savings Ledger
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS savings_ledger (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            account_no VARCHAR(20) NOT NULL,
            type VARCHAR(20) NOT NULL, -- 'deposit', 'withdrawal', 'interest'
            amount REAL NOT NULL,
            balance_after REAL NOT NULL,
            date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (account_no) REFERENCES savings_accounts(account_no)
        )
    `);

    // 12. Term Deposits (FD)
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS term_deposits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            amount REAL NOT NULL,
            duration_months INTEGER NOT NULL,
            interest_rate REAL NOT NULL,
            start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            maturity_date DATETIME NOT NULL,
            status TEXT DEFAULT 'active',
            FOREIGN KEY (customer_id) REFERENCES customers(id)
        )
    `);

    // 13. Vouchers
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS vouchers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            voucher_no VARCHAR(50) UNIQUE NOT NULL,
            type VARCHAR(20) NOT NULL, -- 'credit', 'debit'
            amount REAL NOT NULL,
            narration TEXT,
            date DATETIME DEFAULT CURRENT_TIMESTAMP,
            created_by INTEGER NOT NULL,
            FOREIGN KEY (created_by) REFERENCES users(id)
        )
    `);
    // 14. JL Referrals
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS jl_referrals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            referrer_id INTEGER NOT NULL,
            referee_id INTEGER NOT NULL,
            loan_id INTEGER NOT NULL,
            commission_amount REAL DEFAULT 0,
            status TEXT DEFAULT 'pending', -- pending, paid
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (referrer_id) REFERENCES customers(id),
            FOREIGN KEY (referee_id) REFERENCES customers(id),
            FOREIGN KEY (loan_id) REFERENCES loans(id)
        )
    `);

    // 15. JL Transactions
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS jl_transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            loan_id INTEGER NOT NULL,
            type VARCHAR(20) NOT NULL, -- 'disbursement', 'repayment'
            amount REAL NOT NULL,
            date DATETIME DEFAULT CURRENT_TIMESTAMP,
            remarks TEXT,
            FOREIGN KEY (loan_id) REFERENCES loans(id)
        )
    `);

    // 16. Deposit Loans
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS deposit_loans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fd_id INTEGER NOT NULL,
            customer_id INTEGER NOT NULL,
            loan_amount REAL NOT NULL,
            emi_amount REAL NOT NULL,
            tenure INTEGER NOT NULL,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (fd_id) REFERENCES term_deposits(id),
            FOREIGN KEY (customer_id) REFERENCES customers(id)
        )
    `);

    // 17. DL Renewals
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS dl_renewals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            loan_id INTEGER NOT NULL,
            old_end_date DATETIME NOT NULL,
            new_end_date DATETIME NOT NULL,
            revised_interest REAL NOT NULL,
            renewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (loan_id) REFERENCES deposit_loans(id)
        )
    `);

    // 18. Property Details
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS property_details (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            address TEXT NOT NULL,
            valuation REAL NOT NULL,
            doc_type VARCHAR(50) NOT NULL,
            FOREIGN KEY (customer_id) REFERENCES customers(id)
        )
    `);

    // 19. Property Loans
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS property_loans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            property_id INTEGER NOT NULL,
            loan_amount REAL NOT NULL,
            status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (property_id) REFERENCES property_details(id)
        )
    `);

    // 20. OL Transactions (Other Loans)
    await dbAsync.run(`
        CREATE TABLE IF NOT EXISTS ol_transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            loan_type VARCHAR(50) NOT NULL,
            customer_id INTEGER NOT NULL,
            amount REAL NOT NULL,
            type VARCHAR(20) NOT NULL, -- 'disbursement', 'repayment'
            date DATETIME DEFAULT CURRENT_TIMESTAMP,
            remarks TEXT,
            FOREIGN KEY (customer_id) REFERENCES customers(id)
        )
    `);

    // INDEX BUILDER FOR PERFORMANCE
    await dbAsync.run('CREATE INDEX IF NOT EXISTS idx_cust_loans ON loans(customer_id)');
    await dbAsync.run('CREATE INDEX IF NOT EXISTS idx_branch_loans ON loans(branch_id)');
    await dbAsync.run('CREATE INDEX IF NOT EXISTS idx_jl_trans_loan_id ON jl_transactions(loan_id)');
    await dbAsync.run('CREATE INDEX IF NOT EXISTS idx_dl_fd_id ON deposit_loans(fd_id)');
    await dbAsync.run('CREATE INDEX IF NOT EXISTS idx_prop_cust_id ON property_details(customer_id)');
    await dbAsync.run('CREATE INDEX IF NOT EXISTS idx_prop_loans_prop_id ON property_loans(property_id)');
    // Branch indexes
    await dbAsync.run('CREATE INDEX IF NOT EXISTS idx_branch_city ON branches(city)');
    await dbAsync.run('CREATE INDEX IF NOT EXISTS idx_branch_state ON branches(state)');

}

initDatabase().catch(err => console.error('DB Init Error:', err));

module.exports = dbAsync;
