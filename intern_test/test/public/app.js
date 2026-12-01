
const roomSelect = document.getElementById('room_id');
const viewRoom = document.getElementById('view_room');
const bookingForm = document.getElementById('bookingForm');
const bookingMessage = document.getElementById('bookingMessage');
const bookingsList = document.getElementById('bookingsList');
const roomCards = document.getElementById('roomCards');

// Get local date in YYYY-MM-DD format
function getLocalDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// Set default dates
document.getElementById('booking_date').value = getLocalDate();
document.getElementById('view_date').value = getLocalDate();

// Generate 30-minute time slots
function generateTimeSlots() {
    const timeSelects = ['start_time', 'end_time'];

    timeSelects.forEach(id => {
        const select = document.getElementById(id);

        for (let minutes = 9 * 60; minutes <= 18 * 60; minutes += 30) {
            const hours = Math.floor(minutes / 60);
            const mins = minutes % 60;

            const time =
                String(hours).padStart(2, '0') +
                ':' +
                String(mins).padStart(2, '0');

            const option = document.createElement('option');
            option.value = time;
            option.textContent = time;

            select.appendChild(option);
        }
    });

    // Default start and end time
    document.getElementById('start_time').value = '10:00';
    document.getElementById('end_time').value = '11:00';
}

// Load rooms
async function loadRooms() {
    try {
        const response = await fetch('/api/rooms');

        if (!response.ok) {
            throw new Error('Unable to load rooms');
        }

        const rooms = await response.json();

        roomSelect.innerHTML = '';
        viewRoom.innerHTML = '';
        roomCards.innerHTML = '';

        document.getElementById('roomCount').textContent =
            `${rooms.length} rooms`;

        rooms.forEach((room, index) => {
            // Booking form dropdown
            const option1 = document.createElement('option');
            option1.value = room.id;
            option1.textContent = `${room.name} (${room.capacity} seats)`;
            roomSelect.appendChild(option1);

            // Schedule dropdown
            const option2 = document.createElement('option');
            option2.value = room.id;
            option2.textContent = room.name;
            viewRoom.appendChild(option2);

            // Room card
            const card = document.createElement('div');
            card.className = 'room-card';

            const top = document.createElement('div');
            top.className = 'room-card-top';

            const iconBox = document.createElement('div');
            iconBox.className = 'room-icon';
            iconBox.textContent = ['▤', '▥', '▦'][index % 3];

            const tag = document.createElement('span');
            tag.className = 'room-tag';
            tag.textContent = 'Meeting room';

            top.appendChild(iconBox);
            top.appendChild(tag);

            const name = document.createElement('h3');
            name.textContent = room.name;

            const capacity = document.createElement('div');
            capacity.className = 'room-capacity';
            capacity.textContent = `♙  Capacity: ${room.capacity} people`;

            const footer = document.createElement('div');
            footer.className = 'room-card-footer';

            const availability = document.createElement('span');
            availability.textContent = '09:00 – 18:00';

            const button = document.createElement('button');
            button.textContent = 'Book room →';

            button.addEventListener('click', () => {
                roomSelect.value = room.id;

                document.getElementById('book-room')
                    .scrollIntoView({ behavior: 'smooth' });
            });

            footer.appendChild(availability);
            footer.appendChild(button);

            card.appendChild(top);
            card.appendChild(name);
            card.appendChild(capacity);
            card.appendChild(footer);

            roomCards.appendChild(card);
        });

    } catch (error) {
        roomCards.textContent = 'Unable to load rooms.';
    }
}

// Create booking
bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        room_id: Number(roomSelect.value),
        person_name: document.getElementById('person_name').value.trim(),
        booking_date: document.getElementById('booking_date').value,
        start_time: document.getElementById('start_time').value,
        end_time: document.getElementById('end_time').value,
        attendees: Number(document.getElementById('attendees').value)
    };

    try {
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        bookingMessage.textContent = result.message || result.error;
        bookingMessage.className = response.ok ? 'message success' : 'message error';

        if (response.ok) {
            // Update day view to the booked room/date
            viewRoom.value = data.room_id;
            document.getElementById('view_date').value = data.booking_date;

            // Reset only booking inputs
            document.getElementById('person_name').value = '';
            document.getElementById('attendees').value = '';

            await loadBookings();
        }

    } catch (error) {
        bookingMessage.textContent = 'Unable to connect to the server.';
        bookingMessage.className = 'message error';
    }
});

// View bookings
document.getElementById('viewBookings')
    .addEventListener('click', loadBookings);

async function loadBookings() {
    const roomId = viewRoom.value;
    const date = document.getElementById('view_date').value;

    if (!roomId || !date) {
        bookingsList.innerHTML = '';

        const message = document.createElement('div');
        message.className = 'empty-state';
        message.textContent = 'Please select a room and date.';

        bookingsList.appendChild(message);
        return;
    }

    try {
        const response = await fetch(
            `/api/bookings?room_id=${encodeURIComponent(roomId)}&date=${encodeURIComponent(date)}`
        );

        if (!response.ok) {
            throw new Error('Unable to load bookings');
        }

        const bookings = await response.json();

        bookingsList.innerHTML = '';

        document.getElementById('bookingCount').textContent =
            bookings.length;

        if (bookings.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';

            const icon = document.createElement('div');
            icon.className = 'empty-icon';
            icon.textContent = '◷';

            const message = document.createElement('p');
            message.textContent = 'No bookings found for this day.';

            empty.appendChild(icon);
            empty.appendChild(message);

            bookingsList.appendChild(empty);
            return;
        }

        bookings.forEach(booking => {
            const item = document.createElement('div');
            item.className = 'booking-item';

            const time = document.createElement('div');
            time.className = 'booking-time';
            time.textContent =
                `${booking.start_time} – ${booking.end_time}`;

            const details = document.createElement('div');
            details.className = 'booking-details';

            const person = document.createElement('strong');
            person.textContent = booking.person_name;

            const info = document.createElement('small');
            info.textContent =
                `${booking.attendees} attendees · ${booking.room_name}`;

            details.appendChild(person);
            details.appendChild(info);

            const cancelButton = document.createElement('button');
            cancelButton.textContent = 'Cancel';
            cancelButton.className = 'cancel-btn';

            cancelButton.addEventListener('click', () => {
                cancelBooking(booking.id);
            });

            item.appendChild(time);
            item.appendChild(details);
            item.appendChild(cancelButton);

            bookingsList.appendChild(item);
        });

    } catch (error) {
        bookingsList.textContent = 'Unable to load bookings.';
    }
}

// Cancel booking
async function cancelBooking(id) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
        return;
    }

    try {
        const response = await fetch(`/api/bookings/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || 'Unable to cancel booking.');
            return;
        }

        alert(result.message);

        await loadBookings();

    } catch (error) {
        alert('Unable to connect to the server.');
    }
}

// Initialize application
generateTimeSlots();
loadRooms();
