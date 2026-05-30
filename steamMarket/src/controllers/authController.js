const User = require('../models/userModel');
const { hashPassword, verifyPassword } = require('../crypto/hash');

exports.loginForm = (req, res) => {
    res.render('pages/auth/login');
};

exports.login = (req, res) => {
    const { name, password } = req.body;
    User.findUserByName(name, (error, users) => {
        if (error || !users || users.length === 0) {
            return res.redirect('/auth/login');
        }
        if (!verifyPassword(password, users[0].password)) {
            return res.redirect('/auth/login');
        }
        req.session.userId = users[0].id;
        res.redirect('/');
    });
};

exports.logout = (req, res) => {
    req.session.destroy(() => res.redirect('/auth/login'));
};

exports.registerForm = (req, res) => {
    res.render('pages/auth/register');
};

exports.register = (req, res) => {
    const { name, password, balance } = req.body;
    User.findUserByName(name, (error, users) => {
        if (error || (users && users.length > 0)) {
            return res.redirect('/auth/register');
        }
        const hashedPassword = hashPassword(password);
        User.createUser(name, hashedPassword, Number(balance || 0), (createError) => {
            if (createError) {
                return res.redirect('/auth/register');
            }
            res.redirect('/auth/login');
        });
    });
};
