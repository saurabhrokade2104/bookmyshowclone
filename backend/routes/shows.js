const express = require('express');
const pool = require('../db');
const { verifyToken, verifyAdmin } = require('../middleware/auth');
const router = express.Router();

// Get shows for a specific movie (grouped by theater and date)
router.get('/:movieId', async (req, res) => {
    try {
        const shows = await pool.query(
            `SELECT s.id, s.show_time, s.date, t.id as theater_id, t.name as theater_name, t.location 
       FROM shows s 
       JOIN theaters t ON s.theater_id = t.id 
       WHERE s.movie_id = $1 
       ORDER BY t.name, s.show_time`,
            [req.params.movieId]
        );

        // Grouping by theater for the frontend
        const theatersMap = {};
        shows.rows.forEach(show => {
            if (!theatersMap[show.theater_id]) {
                theatersMap[show.theater_id] = {
                    id: show.theater_id,
                    name: show.theater_name,
                    location: show.location,
                    shows: []
                };
            }
            theatersMap[show.theater_id].shows.push({
                id: show.id,
                show_time: show.show_time,
                date: show.date
            });
        });

        res.json(Object.values(theatersMap));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add showtime (Admin only)
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
    const { movie_id, theater_id, show_time, date } = req.body;
    try {
        const newShow = await pool.query(
            'INSERT INTO shows (movie_id, theater_id, show_time, date) VALUES ($1, $2, $3, $4) RETURNING *',
            [movie_id, theater_id, show_time, date]
        );
        res.status(201).json(newShow.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
