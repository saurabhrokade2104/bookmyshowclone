const express = require('express');
const pool = require('../db');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();

// Get all seats for a show (also handles expiring old holds)
router.get('/:showId', async (req, res) => {
    try {
        const showId = req.params.showId;

        // 1. Release expired holds (older than 10 minutes)
        await pool.query(`
      UPDATE seats 
      SET status = 'AVAILABLE', held_by = NULL, held_at = NULL 
      WHERE status = 'HELD' AND held_at < NOW() - INTERVAL '10 minutes' AND show_id = $1
    `, [showId]);

        // 2. Fetch seats
        const seatsRes = await pool.query(
            'SELECT id, row_str, col_num, category, price, status, held_by FROM seats WHERE show_id = $1 ORDER BY row_str, col_num',
            [showId]
        );

        res.json(seatsRes.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Hold a seat (or multiple seats)
router.post('/hold', verifyToken, async (req, res) => {
    const { seatIds } = req.body; // array of seat ids
    const userId = req.userId;

    try {
        // Basic check if seats are available
        // A better approach is using returning after update, but let's do a transactional update
        await pool.query('BEGIN');

        // Make sure all seats are AVAILABLE or held by the SAME user
        const seatsCheck = await pool.query(
            'SELECT id, status, held_by FROM seats WHERE id = ANY($1::int[]) FOR UPDATE',
            [seatIds]
        );

        const unavailableSeats = seatsCheck.rows.filter(
            s => s.status === 'BOOKED' || (s.status === 'HELD' && s.held_by !== userId)
        );

        if (unavailableSeats.length > 0) {
            await pool.query('ROLLBACK');
            return res.status(400).json({ message: 'Some seats are already booked or held.', unavailableSeats });
        }

        // Update to HELD
        await pool.query(
            `UPDATE seats 
       SET status = 'HELD', held_by = $1, held_at = NOW() 
       WHERE id = ANY($2::int[])`,
            [userId, seatIds]
        );

        await pool.query('COMMIT');
        res.json({ message: 'Seats held successfully' });
    } catch (err) {
        await pool.query('ROLLBACK');
        res.status(500).json({ message: err.message });
    }
});

// Release a single seat hold (if user deselects)
router.post('/release', verifyToken, async (req, res) => {
    const { seatId } = req.body;
    const userId = req.userId;

    try {
        await pool.query(
            `UPDATE seats 
       SET status = 'AVAILABLE', held_by = NULL, held_at = NULL 
       WHERE id = $1 AND held_by = $2 AND status = 'HELD'`,
            [seatId, userId]
        );
        res.json({ message: 'Seat released' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
