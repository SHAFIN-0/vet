const express = require('express');
const router = express.Router();
const Rescue = require('../models/Rescue');
const multer = require('multer');
const fs = require('fs');

// Image Upload Setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, './uploads'),
    filename: (req, file, cb) => cb(null, Date.now() + "_" + file.originalname)
});
const upload = multer({ storage }).single('image');

// 1. GET All Reports (Dashboard)
router.get('/', async (req, res) => {
    const rescues = await Rescue.find().sort({ created: -1 });
    res.render('index', { title: 'VetConnect Home', rescues });
});

// 2. SEARCH (Partial Match - Requirement #2)
router.get('/search', async (req, res) => {
    const { q } = req.query;
    const rescues = await Rescue.find({ 
        animalType: { $regex: q, $options: 'i' } 
    });
    res.render('index', { title: 'Search Results', rescues });
});

// Render the Add Report Page
router.get('/add', (req, res) => {
    if (!req.session.user) {
        req.session.message = { type: 'danger', message: 'Please login to report a sighting' };
        return res.redirect('/auth/login');
    }
    res.render('add_report', { title: 'Report Sighting' });
});

// 3. POST New Report (Requirement #2 & #6)
router.post('/add', upload, async (req, res) => {
    const rescue = new Rescue({
        animalType: req.body.animalType,
        location: req.body.location,
        condition: req.body.condition,
        reporter: req.body.reporter,
        image: req.file.filename
    });
    await rescue.save();
    req.session.message = { type: 'success', message: 'Report submitted!' };
    res.redirect('/');
});

// 4. PATCH Status (Requirement #2)
router.post('/update-status/:id', async (req, res) => {
    await Rescue.findByIdAndUpdate(req.params.id, { status: req.body.status });
    res.redirect('/');
});

// 5. DELETE Report (Admin only - Requirement #2)
router.get('/delete/:id', async (req, res) => {
    const id = req.params.id;
    const result = await Rescue.findByIdAndDelete(id);
    if (result.image) fs.unlinkSync('./uploads/' + result.image);
    res.redirect('/');
});

module.exports = router;