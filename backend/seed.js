const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const pool = require('./db');

async function seed() {
    try {
        // 1. Run schema (assuming bookmyshow1 is manually created or we are inside it)
        const schemaPath = path.join(__dirname, 'database.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Creating tables...');
        await pool.query(schemaSql);
        console.log('Tables created successfully.');

        // 2. Create Admin User
        console.log('Creating admin user...');
        const adminEmail = 'saurabh@gmail.com';
        const adminPasswordRaw = 'Saurabh2104@';
        const saltRounds = 10;
        const adminPasswordHash = await bcrypt.hash(adminPasswordRaw, saltRounds);

        const insertAdminRes = await pool.query(
            `INSERT INTO users (name, email, password_hash, role) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (email) DO NOTHING
       RETURNING id;`,
            ['Admin User', adminEmail, adminPasswordHash, 'admin']
        );
        if (insertAdminRes.rowCount > 0) console.log('Admin user created.');
        else console.log('Admin user already exists.');

        // 3. Create 2 Hardcoded Movies
        console.log('Creating hardcoded movies...');

        // Movie 1: The Kerala Story 2
        const movie1Params = [
            'The Kerala Story 2: Goes Beyond - (Hindi)',
            'https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/the-kerala-story-2-goes-beyond-et00435422-1740994118.jpg',
            'Drama, Social',
            'Hindi',
            '2h 11m',
            'Adah Sharma, Yogita Bihani',
            'A story going beyond.',
            '2026-03-05'
        ];

        // Movie 2: O Romeo
        const movie2Params = [
            'O Romeo',
            'https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/o-romeo-et00434313-1740632341.jpg',
            'Action, Romantic, Thriller',
            'Hindi',
            '2h 59m',
            'Shahid Kapoor, Triptii Dimri',
            'Action love story.',
            '2026-02-13'
        ];

        const insertMovieQuery = `
      INSERT INTO movies (title, poster_url, genre, language, duration, cast_list, synopsis, release_date) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id;
    `;

        let movieId1, movieId2;

        const res1 = await pool.query('SELECT id FROM movies WHERE title = $1', [movie1Params[0]]);
        if (res1.rows.length === 0) {
            const m1Res = await pool.query(insertMovieQuery, movie1Params);
            movieId1 = m1Res.rows[0].id;
            console.log('Movie 1 added.');
        } else {
            movieId1 = res1.rows[0].id;
            console.log('Movie 1 already exists.');
        }

        const res2 = await pool.query('SELECT id FROM movies WHERE title = $1', [movie2Params[0]]);
        if (res2.rows.length === 0) {
            const m2Res = await pool.query(insertMovieQuery, movie2Params);
            movieId2 = m2Res.rows[0].id;
            console.log('Movie 2 added.');
        } else {
            movieId2 = res2.rows[0].id;
            console.log('Movie 2 already exists.');
        }

        // 4. Create 2 Theaters
        console.log('Creating theaters...');
        const insertTheaterQuery = `INSERT INTO theaters (name, location) VALUES ($1, $2) RETURNING id;`;
        let t1Id, t2Id;

        const tRes1 = await pool.query('SELECT id FROM theaters WHERE name = $1', ['Fun Time Multiplex: Sinhagad Road']);
        if (tRes1.rows.length === 0) {
            const tr1 = await pool.query(insertTheaterQuery, ['Fun Time Multiplex: Sinhagad Road', 'Sinhagad Road, Pune']);
            t1Id = tr1.rows[0].id;
        } else {
            t1Id = tRes1.rows[0].id;
        }

        const tRes2 = await pool.query('SELECT id FROM theaters WHERE name = $1', ['INOX Megaplex Phoenix Mall of the Millennium Wakad']);
        if (tRes2.rows.length === 0) {
            const tr2 = await pool.query(insertTheaterQuery, ['INOX Megaplex Phoenix Mall of the Millennium Wakad', 'Wakad, Pune']);
            t2Id = tr2.rows[0].id;
        } else {
            t2Id = tRes2.rows[0].id;
        }

        // 5. Create Shows for the Movies at these theaters (Date: 2026-03-05 to 2026-03-12)
        console.log('Creating shows...');
        const insertShowQuery = `INSERT INTO shows (movie_id, theater_id, show_time, date) VALUES ($1, $2, $3, $4) RETURNING id;`;

        const showDates = ['2026-03-05', '2026-03-06', '2026-03-07'];
        const showTimes = ['09:45:00', '12:00:00', '14:15:00', '16:30:00'];

        // Check if shows exist
        const sRes = await pool.query('SELECT id FROM shows LIMIT 1');
        let showIds = [];

        if (sRes.rows.length === 0) {
            for (let date of showDates) {
                for (let time of showTimes) {
                    // Add for both movies, both theaters
                    let s1 = await pool.query(insertShowQuery, [movieId1, t1Id, time, date]);
                    let s2 = await pool.query(insertShowQuery, [movieId1, t2Id, time, date]);
                    let s3 = await pool.query(insertShowQuery, [movieId2, t1Id, time, date]);
                    let s4 = await pool.query(insertShowQuery, [movieId2, t2Id, time, date]);

                    showIds.push(s1.rows[0].id, s2.rows[0].id, s3.rows[0].id, s4.rows[0].id);
                }
            }
            console.log('Shows created.');
        } else {
            console.log('Shows already exist.');
            const allShows = await pool.query('SELECT id FROM shows');
            showIds = allShows.rows.map(r => r.id);
        }

        // 6. Generate Seats for all shows
        console.log('Generating seats...');

        const seatsRes = await pool.query('SELECT id FROM seats LIMIT 1');
        if (seatsRes.rows.length === 0) {
            const insertSeatQuery = `INSERT INTO seats (show_id, row_str, col_num, category, price) VALUES ($1, $2, $3, $4, $5)`;
            const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
            const cols = 15;

            for (let showId of showIds) {
                for (let row of rows) {
                    for (let col = 1; col <= cols; col++) {
                        // Assign Categories and Prices based on row
                        let cat, price;
                        if (row === 'A' || row === 'B') { cat = 'Silver'; price = 150.00; }
                        else if (row === 'C' || row === 'D') { cat = 'Gold'; price = 250.00; }
                        else { cat = 'Platinum'; price = 350.00; }

                        await pool.query(insertSeatQuery, [showId, row, col, cat, price]);
                    }
                }
            }
            console.log('Seats generated.');
        } else {
            console.log('Seats already exist.');
        }

        console.log('Seeding completed successfully.');

    } catch (error) {
        console.error('Error during seeding:', error);
    } finally {
        pool.end();
    }
}

seed();
