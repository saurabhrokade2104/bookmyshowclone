const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const { Pool } = require('pg');
require('dotenv').config();

// Config
const NUM_USERS = 3; // Number of concurrent browsers/users to test
const FRONTEND_URL = 'http://localhost:5173';

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

async function runSeleniumConcurrencyTest() {
    console.log(`Starting Selenium Concurrency Test with ${NUM_USERS} concurrent browsers...`);

    // 1. Get a show and an available seat from DB
    const showRes = await pool.query('SELECT id FROM shows LIMIT 1');
    if (showRes.rows.length === 0) throw new Error("No shows found in DB!");
    const showId = showRes.rows[0].id;

    // Clear previous holds for this show
    await pool.query(`UPDATE seats SET status = 'AVAILABLE', held_by = NULL, held_at = NULL WHERE show_id = $1`, [showId]);

    const seatRes = await pool.query(`SELECT id, row_str, col_num FROM seats WHERE show_id = $1 AND status = 'AVAILABLE' LIMIT 1`, [showId]);
    if (seatRes.rows.length === 0) throw new Error("No available seats found for the show!");
    const targetSeat = seatRes.rows[0];
    console.log(`Targeting Seat: ${targetSeat.row_str}${targetSeat.col_num} for Show ID: ${showId}`);

    // 2. Prepare users in DB
    const users = [];
    for (let i = 1; i <= NUM_USERS; i++) {
        const email = `testuser${i}_${Date.now()}@test.com`;
        const pwd = `Testpass123!`;

        // Register user via API (or just insert to DB directly to save time)
        await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: `TestUser${i}`, email: email, password: pwd })
        });

        users.push({ email, pwd });
    }

    console.log(`Created ${NUM_USERS} test users.`);

    // 3. Initialize Browsers
    const drivers = [];
    const options = new chrome.Options();
    options.addArguments('--headless'); // Run headless so it doesn't pop up 50 windows
    options.addArguments('--disable-gpu');
    options.addArguments('--window-size=1280,800');

    for (let i = 0; i < NUM_USERS; i++) {
        const driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .build();
        drivers.push({ driver, user: users[i] });
    }

    try {
        // 4. Login via API and Inject Token
        console.log("Authenticating users and preparing browsers...");
        await Promise.all(drivers.map(async ({ driver, user }) => {
            // Get Token via API
            const res = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user.email, password: user.pwd })
            });
            const data = await res.json();
            const token = data.token;
            const userData = data.user;

            // Go to homepage to establish origin
            await driver.get(`${FRONTEND_URL}/`);

            // Inject into localStorage
            await driver.executeScript(`
           localStorage.setItem('bms_token', '${token}');
           localStorage.setItem('bms_user', JSON.stringify(${JSON.stringify(userData)}));
       `);

            // Navigate directly to Seat Selection
            await driver.get(`${FRONTEND_URL}/seat-layout/${showId}`);

            // wait for seats to load - looking for the specific seat
            try {
                await driver.wait(until.elementLocated(By.xpath(`//div[contains(@class, 'seat') and text()='${targetSeat.col_num}']`)), 15000);
            } catch (err) {
                const url = await driver.getCurrentUrl();
                const source = await driver.getPageSource();
                console.error(`Timeout waiting for seat. Current URL: ${url}`);
                console.error(`Page Source snippet: ${source.substring(0, 500)}`);
                throw err;
            }
        }));

        // 6. SIMULTANEOUS CLICK
        console.log(`All browsers ready. Attempting simultaneous click on seat ${targetSeat.row_str}${targetSeat.col_num}...`);

        // We try to trigger the clicks as closely together as possible
        const clickPromises = drivers.map(async ({ driver, user }, index) => {
            try {
                const seatEl = await driver.findElement(By.xpath(`//div[contains(@class, 'seat') and text()='${targetSeat.col_num}']`));
                await seatEl.click();

                // Click Pay button
                const payBtn = await driver.wait(until.elementLocated(By.xpath(`//button[contains(text(), 'Pay Rs.')]`)), 10000);
                await payBtn.click();

                // Wait to see if we reach payment page or get an alert/error
                await driver.wait(until.urlContains('/payment'), 10000);
                return `User ${index + 1} (${user.email}) SUCCESS - Reached payment page!`;
            } catch (e) {
                return `User ${index + 1} (${user.email}) FAILED/BLOCKED - As expected. Error: ${e.message.split('\n')[0]}`;
            }
        });

        const results = await Promise.allSettled(clickPromises);

        console.log("\n--- TEST RESULTS ---");
        results.forEach(r => console.log(r.value || r.reason));

        // Verify DB
        const finalSeatRes = await pool.query(`SELECT status, held_by FROM seats WHERE id = $1`, [targetSeat.id]);
        console.log(`Final Database Seat Status: ${finalSeatRes.rows[0].status}`);

    } finally {
        console.log("Cleaning up browsers...");
        for (const { driver } of drivers) {
            await driver.quit();
        }
        await pool.end();
    }
}

runSeleniumConcurrencyTest().catch(console.error);
