# Jewel Loan Management System

A production-ready full-stack application built with React, Node.js, Express, and MySQL.

## Prerequisites
- Node.js (v18 or higher)
- MySQL Server (XAMPP, WAMP, or standalone MySQL)

## Database Setup
1. Open your MySQL client (e.g., phpMyAdmin, MySQL Workbench, or CLI).
2. Create a new database named `jewel_loan` or just run the provided script.
3. Import the `db/schema.sql` file. This script will automatically create the tables and insert demo users.
   - Using MySQL Workbench or phpMyAdmin: Open the file and click "Execute/Go".
   - Using CLI: `mysql -u root -p < db/schema.sql`

## Running the Application

### 1. Start the Backend Server
Open a terminal inside the `backend` folder and run:
```bash
cd backend
npm install
npm start
```
The backend will start on `http://localhost:5000`. Ensure your standard MySQL installation is accessible on `localhost` with user `root` and no password (as per `.env`). If you have a different MySQL setup, update `backend/.env` with your DB credentials.

### 2. Start the Frontend App
Open a new terminal inside the `frontend` folder and run:
```bash
cd frontend
npm install
npm run dev
```
The frontend will start on your local machine (typically `http://localhost:3000` or `http://localhost:5173`). Open the browser using the provided link.

## Demo Accounts
Use the following credentials to log in:
- Super Admin: `superadmin` / `1234`
- Admin: `admin1` / `1234`
- User: `user1` / `1234`

Enjoy the application!
