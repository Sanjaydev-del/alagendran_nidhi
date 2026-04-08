const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function importDatabase() {
    try {
        console.log('Connecting to MySQL (without specific database) to create it if needed...');
        const initialConnection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            multipleStatements: true
        });

        const sql = fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf-8');
        
        console.log('Executing schema.sql...');
        await initialConnection.query(sql);
        console.log('Database schema and sample data imported successfully!');
        
        await initialConnection.end();
        process.exit(0);
    } catch (err) {
        console.error('Error importing database:', err.message);
        process.exit(1);
    }
}

importDatabase();
