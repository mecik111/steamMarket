const mysql = require('mysql');

const DB_NAME = process.env.DB_NAME || 'notesdb';

const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
    connectionLimit: 10,
    waitForConnections: true,
    queueLimit: 0
});

function probeConnection(remainingRetries = 20) {
    db.getConnection((err, connection) => {
        if (err) {
            console.error('Error connecting to the database:', err.code || err);

            if (remainingRetries <= 0) return;

            setTimeout(() => probeConnection(remainingRetries - 1), 1000);
            return;
        }

        connection.release();
        console.log('Connected to the MySQL database.');
    });
}

probeConnection();

module.exports = db;
