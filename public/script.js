const API_URL = '/api';

// DOM Elements
const addStudentForm = document.getElementById('add-student-form');
const studentsTableBody = document.querySelector('#students-table tbody');
const modal = document.getElementById('attendance-modal');
const closeModal = document.querySelector('.close');
const markAttendanceForm = document.getElementById('mark-attendance-form');
const historyList = document.getElementById('history-list');

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }
    fetchStudents();
});

// Logout
document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
});

// Helper to get headers with token
const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'x-auth-token': token
    };
};

// Add Student
addStudentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const student = {
        name: document.getElementById('name').value,
        rollNumber: document.getElementById('rollNumber').value,
        className: document.getElementById('className').value
    };

    try {
        const res = await fetch(`${API_URL}/students`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(student)
        });

        if (res.ok) {
            addStudentForm.reset();
            fetchStudents();
            alert('Student added successfully');
        } else {
            const data = await res.json();
            alert(data.msg || 'Error adding student');
        }
    } catch (err) {
        console.error(err);
        alert('Server Error');
    }
});

// Fetch Students
async function fetchStudents() {
    try {
        const res = await fetch(`${API_URL}/students`, {
            headers: getHeaders()
        });
        if (res.status === 401) {
            localStorage.removeItem('token');
            window.location.href = 'login.html';
            return;
        }
        const students = await res.json();
        renderStudents(students);
    } catch (err) {
        console.error(err);
    }
}


// Render Students Table
function renderStudents(students) {
    studentsTableBody.innerHTML = '';

    students.forEach(student => {
        const tr = document.createElement('tr');

        // Check today's attendance
        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = student.attendance.find(a =>
            new Date(a.date).toISOString().split('T')[0] === today
        );

        const status = todayAttendance ? todayAttendance.status : 'Not Marked';
        const statusClass = status === 'Present' ? 'status-present' : (status === 'Absent' ? 'status-absent' : '');

        tr.innerHTML = `
            <td>${student.rollNumber}</td>
            <td>${student.name}</td>
            <td>${student.className}</td>
            <td class="${statusClass}">${status}</td>
            <td>
                <button class="btn primary" onclick="openModal('${student._id}', '${student.name}')">Mark / View</button>
            </td>
        `;
        studentsTableBody.appendChild(tr);
    });
}

// Modal Logic
function openModal(id, name) {
    document.getElementById('modal-student-name').innerText = `Attendance: ${name}`;
    document.getElementById('attendance-student-id').value = id;
    document.getElementById('attendance-date').valueAsDate = new Date();

    fetchStudentAttendance(id);
    modal.style.display = 'block';
}

closeModal.onclick = () => {
    modal.style.display = 'none';
};

window.onclick = (event) => {
    if (event.target == modal) {
        modal.style.display = 'none';
    }
};

// Mark Attendance
markAttendanceForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('attendance-student-id').value;
    const date = document.getElementById('attendance-date').value;
    const status = document.querySelector('input[name="status"]:checked').value;

    try {
        const res = await fetch(`${API_URL}/attendance`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ studentId: id, status, date })
        });

        if (res.ok) {
            fetchStudents(); // Refresh main table
            fetchStudentAttendance(id); // Refresh history
            alert('Attendance marked');

        } else {
            alert('Error marking attendance');
        }
    } catch (err) {
        console.error(err);
    }
});

// Fetch History
async function fetchStudentAttendance(id) {
    try {
        const res = await fetch(`${API_URL}/attendance/${id}`, {
            headers: {
                'x-auth-token': localStorage.getItem('token')
            }
        });
        const attendance = await res.json();

        historyList.innerHTML = '';
        attendance.forEach(record => {
            const li = document.createElement('li');
            const date = new Date(record.date).toLocaleDateString();
            li.innerHTML = `
                <span>${date}</span>
                <span class="${record.status === 'Present' ? 'status-present' : 'status-absent'}">
                    ${record.status}
                </span>
            `;
            historyList.appendChild(li);
        });
    } catch (err) {
        console.error(err);
    }
}
