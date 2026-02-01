require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Database Connection
mongoose.connect(process.env.DB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.log(err));

// Middlewares
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static('uploads'));

app.use(session({
    secret: 'my secret key',
    saveUninitialized: true,
    resave: false
}));

app.use((req, res, next) => {
    res.locals.message = req.session.message;
    delete req.session.message;
    res.locals.user = req.session.user || null;
    next();
});

// Set Template Engine
app.set('view engine', 'ejs');

// Route Prefix - SWAP THESE
app.use("/auth", require('./routes/auth')); // Specific routes FIRST
app.use("/", require('./routes/rescue'));    // General routes SECOND

app.listen(PORT, () => {
    console.log(`Server started at http://localhost:${PORT}`);
});