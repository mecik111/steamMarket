const crypto = require('crypto');

const Pepper_Hex = process.env.PEPPER;

function getPepper() {
    if (!Pepper_Hex) {
        throw new Error("PEPPER is missing");
    }

    const pepper = Buffer.from(Pepper_Hex.trim(), 'hex')
    if (pepper.length !== 16) {
        throw new Error(`Pepper length ${pepper.length} is invalid`);
    }
    return pepper;
}

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const combined = Buffer.concat([Buffer.from(password), getPepper()]);
    const hash = crypto.scryptSync(combined, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
    const [salt, storedHash] = stored.split(':');
    if (!salt || !storedHash) return false;

    const combined = Buffer.concat([Buffer.from(password), getPepper()]);
    const hash = crypto.scryptSync(combined, salt, 64).toString('hex');
    return hash === storedHash;
}

module.exports = { hashPassword, verifyPassword };
