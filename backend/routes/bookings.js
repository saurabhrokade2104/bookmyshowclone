const express = require('express');
const pool = require('../db');
const { verifyToken } = require('../middleware/auth');
const router = express.Router();
const crypto = require('crypto');

// Create a booking
router.post('/', verifyToken, async (req, res) => {
    const { showId, seatIds, totalAmount } = req.body;
    const userId = req.userId;

    try {
        await pool.query('BEGIN');

        // 1. Verify seats are held by this user
        const seatsCheck = await pool.query(
            'SELECT id, status, held_by FROM seats WHERE id = ANY($1::int[]) FOR UPDATE',
            [seatIds]
        );

        const invalidSeats = seatsCheck.rows.filter(
            s => s.held_by !== userId || s.status !== 'HELD'
        );

        if (invalidSeats.length > 0) {
            await pool.query('ROLLBACK');
            return res.status(400).json({ message: 'Cannot book these seats. Hold may have expired.' });
        }

        // 2. Mark seats as BOOKED
        await pool.query(
            `UPDATE seats 
       SET status = 'BOOKED', held_by = $1, held_at = NULL 
       WHERE id = ANY($2::int[])`,
            [userId, seatIds]
        );

        // Fetch seat details for booking record
        const bookedSeatsInfo = await pool.query(
            'SELECT id, row_str, col_num, category, price FROM seats WHERE id = ANY($1::int[])',
            [seatIds]
        );

        // 3. Create booking record
        const reference = 'BMS' + crypto.randomBytes(4).toString('hex').toUpperCase();
        const newBooking = await pool.query(
            `INSERT INTO bookings (user_id, show_id, total_amount, seats_booked, booking_reference) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [userId, showId, totalAmount, JSON.stringify(bookedSeatsInfo.rows), reference]
        );

        // 4. Release any other seats held by this user but not booked
        await pool.query(
            `UPDATE seats 
       SET status = 'AVAILABLE', held_by = NULL, held_at = NULL 
       WHERE status = 'HELD' AND held_by = $1`,
            [userId]
        );

        await pool.query('COMMIT');
        res.status(201).json({ message: 'Booking successful', booking: newBooking.rows[0] });
    } catch (err) {
        await pool.query('ROLLBACK');
        res.status(500).json({ message: err.message });
    }
});

// Get user's bookings
router.get('/', verifyToken, async (req, res) => {
    const userId = req.userId;
    try {
        const bookings = await pool.query(
            `SELECT b.*, s.show_time, s.date, m.title as movie_title, m.poster_url, t.name as theater_name
       FROM bookings b
       JOIN shows s ON b.show_id = s.id
       JOIN movies m ON s.movie_id = m.id
       JOIN theaters t ON s.theater_id = t.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
            [userId]
        );
        res.json(bookings.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all bookings (Admin only)
router.get('/all', verifyToken, async (req, res) => {
    if (req.userRole !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    try {
        const bookings = await pool.query(
            `SELECT b.*, u.email, s.show_time, s.date, m.title as movie_title, t.name as theater_name
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       JOIN shows s ON b.show_id = s.id
       JOIN movies m ON s.movie_id = m.id
       JOIN theaters t ON s.theater_id = t.id
       ORDER BY b.created_at DESC`
        );
        res.json(bookings.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Cancel a booking
router.post('/cancel', verifyToken, async (req, res) => {
    const { bookingId } = req.body;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Verify booking belongs to user
        const bookingResult = await client.query('SELECT * FROM bookings WHERE id = $1 AND user_id = $2', [bookingId, req.userId]);
        if (bookingResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ message: 'Booking not found or unauthorized' });
        }

        const booking = bookingResult.rows[0];
        const seatIds = booking.seats_booked.map(s => s.id || s); // Handle different JSON structures just in case

        // 2. Delete booking
        await client.query('DELETE FROM bookings WHERE id = $1', [bookingId]);

        // 3. Mark seats as AVAILABLE in the seats table
        if (seatIds.length > 0) {
            await client.query(
                'UPDATE seats SET status = $1, held_by = NULL, held_at = NULL WHERE id = ANY($2::int[])',
                ['AVAILABLE', seatIds]
            );
        }

        await client.query('COMMIT');
        res.json({ message: 'Booking cancelled successfully' });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ message: err.message });
    } finally {
        client.release();
    }
});

module.exports = router;
