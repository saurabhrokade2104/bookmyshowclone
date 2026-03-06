const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: 'postgres', // connect to default db
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function init() {
    try {
        const res = await pool.query("SELECT datname FROM pg_database WHERE datname='bookmyshow1'");
        if (res.rows.length === 0) {
            console.log('Database bookmyshow1 does not exist. Creating...');
            await pool.query('CREATE DATABASE bookmyshow1');
            console.log('Database created.');
        } else {
            console.log('Database bookmyshow1 already exists.');
        }
    } catch (err) {
        console.error('Error creating database:', err);
    } finally {
        pool.end();
    }
}

init();
