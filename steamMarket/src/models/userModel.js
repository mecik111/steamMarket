const db = require('../data/connection');

function findUserByName(name, callback) {
    const sql = 'SELECT * FROM users WHERE name = ? LIMIT 1';
    db.query(sql, [name], callback);
}

function createUser(name, password, balance, callback) {
    const sql = 'INSERT INTO users (name, password, balance) VALUES (?, ?, ?)';
    db.query(sql, [name, password, balance], callback);
}

function getUserById(id, callback) {
    const sql = 'SELECT * FROM users WHERE id = ?';
    db.query(sql, [id], callback);
}

module.exports = { findUserByName, createUser, getUserById };
