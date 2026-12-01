
const express = require('express');

const app = express();
const PORT = 3000;

// In-memory storage
const students = [];
let nextId = 1;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Calculate grade
function calculateGrade(percentage) {
    if (percentage >= 75) return 'A';
    if (percentage >= 60) return 'B';
    if (percentage >= 40) return 'C';
    return 'Fail';
}

// GET: Fetch all students
app.get('/api/students', (req, res) => {
    res.json(students);
});

// POST: Add a student
app.post('/api/students', (req, res) => {
    const { name, subject1, subject2, subject3 } = req.body;

    // Validate name
    if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
            error: 'Student name is required.'
        });
    }

    // Validate marks
    const marks = [subject1, subject2, subject3];

    if (
        !marks.every(
            mark =>
                typeof mark === 'number' &&
                Number.isInteger(mark) &&
                mark >= 0 &&
                mark <= 100
        )
    ) {
        return res.status(400).json({
            error: 'Marks must be between 0 and 100'
        });
    }

    // Calculate total and percentage
    const total = subject1 + subject2 + subject3;
    const percentage = (total / 300) * 100;
    const grade = calculateGrade(percentage);

    // Create student object
    const student = {
        id: nextId++,
        name: name.trim(),
        subject1,
        subject2,
        subject3,
        total,
        percentage: Number(percentage.toFixed(2)),
        grade
    };

    // Store in array
    students.push(student);

    res.status(201).json({
        message: 'Student added successfully.',
        student
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
