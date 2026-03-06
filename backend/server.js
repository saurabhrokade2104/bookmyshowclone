const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Required routes
const authRoutes = require('./routes/auth');
const moviesRoutes = require('./routes/movies');
const theatersRoutes = require('./routes/theaters');
const showsRoutes = require('./routes/shows');
const seatsRoutes = require('./routes/seats');
const bookingsRoutes = require('./routes/bookings');
const userRoutes = require('./routes/user');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/movies', moviesRoutes);
app.use('/api/theaters', theatersRoutes);
app.use('/api/shows', showsRoutes);
app.use('/api/seats', seatsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/user', userRoutes);

// Main entry
app.get('/', (req, res) => {
    res.json({ message: 'BookMyShow Clone API is running' });
});

// Server Initialization
app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
});
