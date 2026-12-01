const express = require('express');
const db = require('./database');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

const bookingRoutes = require('./routes/bookings');
app.use('/api/bookings', bookingRoutes);

// List all rooms
app.get('/api/rooms', (req, res) => {
    const rooms = db.prepare('SELECT * FROM rooms').all();
    res.json(rooms);
});

// Home route
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});