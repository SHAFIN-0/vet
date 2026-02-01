const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// This matches: GET /auth/login
router.get('/login', (req, res) => {
    res.render('login', { title: 'Login' });
});

// This matches: GET /auth/register
router.get('/register', (req, res) => {
    res.render('register', { title: 'Register' });
});

// This matches: POST /auth/register
router.post('/register', async (req, res) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        const user = new User({
            name: req.body.name,
            email: req.body.email,
            password: hashedPassword,
            role: req.body.role || 'user'
        });
        await user.save();
        req.session.message = { type: 'success', message: 'Registration successful! Please login.' };
        res.redirect('/auth/login');
    } catch (err) {
        req.session.message = { type: 'danger', message: err.message };
        res.redirect('/auth/register');
    }
});

// This matches: POST /auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user && await bcrypt.compare(password, user.password)) {
            const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
            
            req.session.user = user;
            req.session.token = token;
            
            res.redirect('/');
        } else {
            req.session.message = { type: 'danger', message: 'Invalid credentials' };
            res.redirect('/auth/login');
        }
    } catch (err) {
        res.redirect('/auth/login');
    }
});

// This matches: GET /auth/logout
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

module.exports = router;