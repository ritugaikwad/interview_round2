
const Database = require('better-sqlite3');

const db = new Database('meeting.db');

// Enable foreign key enforcement
db.pragma('foreign_keys = ON');

// Create rooms table
db.exec(`
    CREATE TABLE IF NOT EXISTS rooms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        capacity INTEGER NOT NULL CHECK(capacity > 0)
    );
`);

// Create bookings table
db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_id INTEGER NOT NULL,
        person_name TEXT NOT NULL,
        booking_date TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        attendees INTEGER NOT NULL CHECK(attendees > 0),
        FOREIGN KEY (room_id) REFERENCES rooms(id)
    );
`);

// Seed 3 rooms if they do not already exist
const insertRoom = db.prepare(`
    INSERT OR IGNORE INTO rooms (name, capacity)
    VALUES (?, ?)
`);

insertRoom.run('Conference Room A', 10);
insertRoom.run('Conference Room B', 6);
insertRoom.run('Meeting Room C', 4);

console.log('Database initialized successfully');

module.exports = db;
