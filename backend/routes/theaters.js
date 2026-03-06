const express = require('express');
const pool = require('../db');
const { verifyToken, verifyAdmin } = require('../middleware/auth');
const router = express.Router();

// Add theater (Admin only)
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
    const { name, location } = req.body;
    try {
        const newTheater = await pool.query(
            'INSERT INTO theaters (name, location) VALUES ($1, $2) RETURNING *',
            [name, location]
        );
        res.status(201).json(newTheater.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
