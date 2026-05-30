const db = require('../data/connection');

function getUserById(userId, callback) {
    db.query('SELECT * FROM users WHERE id = ?', [userId], callback);
}

function getItemsByUserId(userId, callback) {
    const sql = 'SELECT * FROM items WHERE owner_id = ? ORDER BY created_at DESC';
    db.query(sql, [userId], callback);
}

function getMarketplaceItems(userId, callback) {
    const sql = `
        SELECT items.*, users.name AS owner_name
        FROM items
        JOIN users ON users.id = items.owner_id
        WHERE items.owner_id <> ?
        ORDER BY items.created_at DESC
    `;
    db.query(sql, [userId], callback);
}

function addItem(ownerId, name, description, price, callback) {
    const sql = 'INSERT INTO items (owner_id, name, description, price) VALUES (?, ?, ?, ?)';
    db.query(sql, [ownerId, name, description, price], callback);
}

function deleteItemByUserAndId(userId, id, callback) {
    db.query('DELETE FROM transaction WHERE item_id = ?', [id], (err) => {
        if (err) return callback(err);
        const sql = 'DELETE FROM items WHERE id = ? AND owner_id = ?';
        db.query(sql, [id, userId], callback);
    });
}

function deleteItemById(id, callback) {
    db.query('DELETE FROM transaction WHERE item_id = ?', [id], (err) => {
        if (err) return callback(err);
        const sql = 'DELETE FROM items WHERE id = ?';
        db.query(sql, [id], callback);
    });
}

function getItemById(id, callback) {
    const sql = 'SELECT * FROM items WHERE id = ?';
    db.query(sql, [id], callback);
}

function updateItemByUserAndId(userId, id, name, description, price, callback) {
    const sql = 'UPDATE items SET name = ?, description = ?, price = ? WHERE id = ? AND owner_id = ?';
    db.query(sql, [name, description, price, id, userId], callback);
}

function buyItem(itemId, buyerId, callback) {
    db.query('SELECT owner_id, price FROM items WHERE id = ?', [itemId], (err, items) => {
        db.query('SELECT balance FROM users WHERE id = ?', [buyerId], (err, users) => {
            if (!items || items.length === 0) return callback(new Error('Item not found'));

            const sellerId = items[0].owner_id;
            const price = items[0].price;

            if (users[0].balance < price) return callback(new Error('Insufficient balance'));

            db.query('UPDATE users SET balance = balance - ? WHERE id = ?', [price, buyerId], () => {
                db.query('UPDATE users SET balance = balance + ? WHERE id = ?', [price, sellerId], () => {
                    db.query('UPDATE items SET owner_id = ? WHERE id = ?', [buyerId, itemId], () => {
                        db.query('INSERT INTO transaction (item_id, buyer_id, seller_id, amount) VALUES (?, ?, ?, ?)',
                            [itemId, buyerId, sellerId, price], callback);
                    });
                });
            });
        });
    });
}

module.exports = {
                    getUserById,
                    getItemsByUserId,
                    getMarketplaceItems,
                    addItem,
                    deleteItemByUserAndId,
                    deleteItemById,
                    getItemById,
                    updateItemByUserAndId,
                    buyItem
                };

