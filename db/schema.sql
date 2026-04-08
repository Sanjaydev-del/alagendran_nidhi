CREATE DATABASE IF NOT EXISTS jewel_loan;
USE jewel_loan;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('superadmin', 'admin', 'user') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    photo_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS loans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    jewel_weight DECIMAL(10, 2) NOT NULL, -- Grams
    gold_rate_per_gram DECIMAL(10, 2) NOT NULL,
    net_weight DECIMAL(10, 2) NOT NULL, -- Calculated based on stones etc., keeping it simple
    loan_amount DECIMAL(15, 2) NOT NULL,
    interest_rate DECIMAL(5, 2) DEFAULT 1.5, -- Monthly percentage
    status ENUM('active', 'closed') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    closed_at TIMESTAMP NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS emi_receipts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    loan_id INT NOT NULL,
    amount_paid DECIMAL(15, 2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (loan_id) REFERENCES loans(id) ON DELETE CASCADE
);

-- Sample Data
-- Passwords are all '1234' with bcrypt hash
INSERT INTO users (username, password, role) VALUES 
('superadmin', '$2b$10$O/swgzBCNtOqKCrKBIzn9.QK2Y2I1Xv4ajyzzbNM9ZNZkqmP46D7K', 'superadmin'),
('admin1', '$2b$10$O/swgzBCNtOqKCrKBIzn9.QK2Y2I1Xv4ajyzzbNM9ZNZkqmP46D7K', 'admin'),
('user1', '$2b$10$O/swgzBCNtOqKCrKBIzn9.QK2Y2I1Xv4ajyzzbNM9ZNZkqmP46D7K', 'user')
ON DUPLICATE KEY UPDATE id=id;
