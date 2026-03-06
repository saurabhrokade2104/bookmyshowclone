-- 1. Create Database (Run this separately if BookMyShow1 doesn't exist)
-- CREATE DATABASE bookmyshow1;
-- \c bookmyshow1;

-- 2. Create Tables

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user', -- 'user' or 'admin'
    profile_picture_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS movies (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    poster_url TEXT,
    genre VARCHAR(255),
    language VARCHAR(100),
    duration VARCHAR(50),
    cast_list TEXT,
    synopsis TEXT,
    release_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS theaters (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS shows (
    id SERIAL PRIMARY KEY,
    movie_id INTEGER REFERENCES movies(id) ON DELETE CASCADE,
    theater_id INTEGER REFERENCES theaters(id) ON DELETE CASCADE,
    show_time TIME NOT NULL,
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS seats (
    id SERIAL PRIMARY KEY,
    show_id INTEGER REFERENCES shows(id) ON DELETE CASCADE,
    row_str VARCHAR(5) NOT NULL,
    col_num INTEGER NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'Silver', 'Gold', 'Platinum'
    status VARCHAR(50) DEFAULT 'AVAILABLE', -- 'AVAILABLE', 'BOOKED', 'HELD'
    held_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    held_at TIMESTAMP,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    show_id INTEGER REFERENCES shows(id) ON DELETE CASCADE,
    total_amount DECIMAL(10, 2) NOT NULL,
    seats_booked JSONB NOT NULL, -- Array of seat IDs or details
    booking_reference VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert admin user (Password will be hashed in the application, this is just a placeholder, we should use the API to create it or script it in Node)
-- We will create a script in Node to seed the initial data including admin and 2 movies.
