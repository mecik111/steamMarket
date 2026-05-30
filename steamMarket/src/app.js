require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');

const app = express();
const authRouter = require('./routes/authRouter');
const itemsRouter = require('./routes/itemsRoutes');
const requireLogin = require('./middleware/requireLogin');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, '../public')));
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'very-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true }
}));

app.use('/auth', authRouter);
app.use('/', requireLogin, itemsRouter);

app.use(require('./middleware/notFound'));

module.exports = app;
