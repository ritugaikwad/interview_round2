
const studentForm = document.getElementById('studentForm');
const studentTable = document.getElementById('studentTable');
const message = document.getElementById('message');
const emptyState = document.getElementById('emptyState');

// Fetch and display students
async function loadStudents() {
    try {
        const response = await fetch('/api/students');

        if (!response.ok) {
            throw new Error('Failed to fetch students');
        }

        const students = await response.json();

        renderStudents(students);
        updateStats(students);

    } catch (error) {
        message.textContent = 'Unable to load student records.';
        message.className = 'message error';
    }
}

// Render student table
function renderStudents(students) {
    studentTable.innerHTML = '';

    document.getElementById('recordCount').textContent =
        `${students.length} records`;

    emptyState.style.display =
        students.length === 0 ? 'block' : 'none';

    students.forEach(student => {
        const row = document.createElement('tr');

        const nameCell = document.createElement('td');
        nameCell.className = 'student-name';
        nameCell.textContent = student.name;

        const subject1Cell = document.createElement('td');
        subject1Cell.textContent = student.subject1;

        const subject2Cell = document.createElement('td');
        subject2Cell.textContent = student.subject2;

        const subject3Cell = document.createElement('td');
        subject3Cell.textContent = student.subject3;

        const totalCell = document.createElement('td');
        totalCell.textContent = `${student.total} / 300`;

        const percentageCell = document.createElement('td');
        percentageCell.textContent =
            `${student.percentage.toFixed(2)}%`;

        const gradeCell = document.createElement('td');

        const badge = document.createElement('span');
        badge.className = `grade-badge grade-${student.grade}`;
        badge.textContent = student.grade;

        gradeCell.appendChild(badge);

        row.appendChild(nameCell);
        row.appendChild(subject1Cell);
        row.appendChild(subject2Cell);
        row.appendChild(subject3Cell);
        row.appendChild(totalCell);
        row.appendChild(percentageCell);
        row.appendChild(gradeCell);

        studentTable.appendChild(row);
    });
}

// Update dashboard statistics
function updateStats(students) {
    const total = students.length;

    const passed = students.filter(
        student => student.percentage >= 40
    ).length;

    const failed = students.filter(
        student => student.percentage < 40
    ).length;

    const average = total === 0
        ? 0
        : students.reduce(
            (sum, student) => sum + student.percentage,
            0
        ) / total;

    document.getElementById('totalStudents').textContent = total;
    document.getElementById('passedStudents').textContent = passed;
    document.getElementById('failedStudents').textContent = failed;

    document.getElementById('averagePercentage').textContent =
        `${average.toFixed(2)}%`;
}

// Submit form
studentForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = {
        name: document.getElementById('name').value.trim(),
        subject1: Number(document.getElementById('subject1').value),
        subject2: Number(document.getElementById('subject2').value),
        subject3: Number(document.getElementById('subject3').value)
    };

    // Frontend validation
    const marks = [
        data.subject1,
        data.subject2,
        data.subject3
    ];

    if (
        !marks.every(
            mark =>
                Number.isInteger(mark) &&
                mark >= 0 &&
                mark <= 100
        )
    ) {
        message.textContent = 'Marks must be between 0 and 100';
        message.className = 'message error';
        return;
    }

    try {
        const response = await fetch('/api/students', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            message.textContent = result.error;
            message.className = 'message error';
            return;
        }

        message.textContent = result.message;
        message.className = 'message success';

        studentForm.reset();

        await loadStudents();

    } catch (error) {
        message.textContent = 'Unable to connect to the server.';
        message.className = 'message error';
    }
});

// Initialize
loadStudents();
