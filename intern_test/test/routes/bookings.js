
const express = require('express');
const db = require('../database');

const router = express.Router();

// CREATE A BOOKING
router.post('/', (req, res) => {
    const {
        room_id,
        person_name,
        booking_date,
        start_time,
        end_time,
        attendees
    } = req.body;

    // Validate required fields
    if (
        room_id === undefined ||
        !person_name?.trim() ||
        !booking_date ||
        !start_time ||
        !end_time ||
        attendees === undefined
    ) {
        return res.status(400).json({
            error: 'All booking fields are required.'
        });
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(booking_date)) {
        return res.status(400).json({
            error: 'Date must be in YYYY-MM-DD format.'
        });
    }

    // Validate real date
    const parsedDate = new Date(`${booking_date}T00:00:00Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== booking_date
    ) {
        return res.status(400).json({
            error: 'Invalid booking date.'
        });
    }

    // Validate time format
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

    if (!timeRegex.test(start_time) || !timeRegex.test(end_time)) {
        return res.status(400).json({
            error: 'Time must be in HH:MM format.'
        });
    }

    // Convert time to minutes
    const toMinutes = (time) => {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    };

    const start = toMinutes(start_time);
    const end = toMinutes(end_time);

    // Validate 30-minute intervals
    if (start % 30 !== 0 || end % 30 !== 0) {
        return res.status(400).json({
            error: 'Booking times must be in 30-minute steps.'
        });
    }

    // Validate working hours
    const openingTime = 9 * 60;
    const closingTime = 18 * 60;

    if (start < openingTime || end > closingTime) {
        return res.status(400).json({
            error: 'Bookings must be between 09:00 and 18:00.'
        });
    }

    // Validate end time
    if (end <= start) {
        return res.status(400).json({
            error: 'End time must be after start time.'
        });
    }

    // Validate duration
    if (end - start > 120) {
        return res.status(400).json({
            error: 'Booking cannot exceed 2 hours.'
        });
    }

    // Validate attendees
    if (!Number.isInteger(attendees) || attendees <= 0) {
        return res.status(400).json({
            error: 'Attendees must be a positive whole number.'
        });
    }

    // Find room
    const room = db.prepare(`
        SELECT * FROM rooms WHERE id = ?
    `).get(room_id);

    if (!room) {
        return res.status(404).json({
            error: 'Room not found.'
        });
    }

    // Validate room capacity
    if (attendees > room.capacity) {
        return res.status(400).json({
            error: `Room capacity is ${room.capacity}. Attendees cannot exceed room capacity.`
        });
    }

    // Check overlapping bookings
    const conflictingBooking = db.prepare(`
        SELECT start_time, end_time
        FROM bookings
        WHERE room_id = ?
          AND booking_date = ?
          AND start_time < ?
          AND end_time > ?
        LIMIT 1
    `).get(room_id, booking_date, end_time, start_time);

    if (conflictingBooking) {
        return res.status(409).json({
            error: `Room already booked from ${conflictingBooking.start_time} to ${conflictingBooking.end_time}`
        });
    }

    // Insert booking
    const result = db.prepare(`
        INSERT INTO bookings (
            room_id,
            person_name,
            booking_date,
            start_time,
            end_time,
            attendees
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        room_id,
        person_name.trim(),
        booking_date,
        start_time,
        end_time,
        attendees
    );

    res.status(201).json({
        message: 'Booking created successfully.',
        booking_id: result.lastInsertRowid
    });
});

// GET BOOKINGS FOR A ROOM AND DATE
router.get('/', (req, res) => {
    const { room_id, date } = req.query;

    if (!room_id || !date) {
        return res.status(400).json({
            error: 'room_id and date are required.'
        });
    }

    const bookings = db.prepare(`
        SELECT
            b.id,
            b.room_id,
            r.name AS room_name,
            r.capacity,
            b.person_name,
            b.booking_date,
            b.start_time,
            b.end_time,
            b.attendees
        FROM bookings b
        JOIN rooms r ON b.room_id = r.id
        WHERE b.room_id = ?
          AND b.booking_date = ?
        ORDER BY b.start_time ASC
    `).all(room_id, date);

    res.json(bookings);
});

// CANCEL A BOOKING
router.delete('/:id', (req, res) => {
    const bookingId = req.params.id;

    // Validate booking ID
    if (!/^\d+$/.test(bookingId)) {
        return res.status(400).json({
            error: 'Invalid booking ID.'
        });
    }

    // Find booking
    const booking = db.prepare(`
        SELECT * FROM bookings WHERE id = ?
    `).get(bookingId);

    if (!booking) {
        return res.status(404).json({
            error: 'Booking not found.'
        });
    }

    // Delete booking
    db.prepare(`
        DELETE FROM bookings WHERE id = ?
    `).run(bookingId);

    res.json({
        message: 'Booking cancelled successfully.',
        booking_id: Number(bookingId)
    });
});

module.exports = router;
