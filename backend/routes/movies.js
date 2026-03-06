const express = require('express');
const pool = require('../db');
const { verifyToken, verifyAdmin } = require('../middleware/auth');
const router = express.Router();

// Get all movies
router.get('/', async (req, res) => {
    try {
        const movies = await pool.query('SELECT * FROM movies ORDER BY release_date DESC');
        res.json(movies.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get movie details
router.get('/:id', async (req, res) => {
    try {
        const movie = await pool.query('SELECT * FROM movies WHERE id = $1', [req.params.id]);
        if (movie.rows.length === 0) return res.status(404).json({ message: 'Movie not found' });
        res.json(movie.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add new movie (Admin only)
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
    const { title, poster_url, genre, language, duration, cast_list, synopsis, release_date } = req.body;
    try {
        const newMovie = await pool.query(
            'INSERT INTO movies (title, poster_url, genre, language, duration, cast_list, synopsis, release_date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
            [title, poster_url, genre, language, duration, cast_list, synopsis, release_date]
        );
        res.status(201).json(newMovie.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
