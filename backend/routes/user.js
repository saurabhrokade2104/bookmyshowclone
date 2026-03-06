const express = require('express');
const pool = require('../db');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

router.get('/profile', verifyToken, async (req, res) => {
    try {
        const user = await pool.query(
            'SELECT id, name, email, role, profile_picture_url, created_at FROM users WHERE id = $1',
            [req.userId]
        );

        if (user.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
