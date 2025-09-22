// Student Dashboard JavaScript
let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const userData = sessionStorage.getItem('user');
    if (!userData) {
        window.location.href = '/login';
        return;
    }

    currentUser = JSON.parse(userData);
    
    // Update user info in navbar
    const userInfo = document.getElementById('userInfo');
    if (userInfo) {
        userInfo.textContent = `Welcome, ${currentUser.name}`;
    }

    // Initialize dashboard
    initializeDashboard();

    // Tab switching functionality
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            // Remove active class from all buttons and panels
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));
            
            // Add active class to clicked button and corresponding panel
            this.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
            
            // Load data when switching tabs
            if (targetTab === 'attendance') {
                loadAttendance();
            } else if (targetTab === 'marks') {
                loadMarks();
            } else if (targetTab === 'exam-venues') {
                loadExamVenues();
            } else if (targetTab === 'da-submission') {
                loadDASubmissions();
            }
        });
    });

    // Load initial data
    loadMyInfo();
    loadAttendance();
    loadMarks();
    loadExamVenues();
    loadDASubmissions();

    // Set up auto-refresh every 10 seconds
    setInterval(() => {
        if (document.getElementById('attendance').classList.contains('active')) {
            loadAttendance();
        }
        if (document.getElementById('marks').classList.contains('active')) {
            loadMarks();
        }
        if (document.getElementById('exam-venues').classList.contains('active')) {
            loadExamVenues();
        }
    }, 10000);

    // Form submissions
    setupFormSubmissions();
});

function initializeDashboard() {
    // Set current date for forms
    const today = new Date().toISOString().split('T')[0];
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
        input.value = today;
    });
}

function setupFormSubmissions() {
    // DA submission form
    const daForm = document.getElementById('daForm');
    if (daForm) {
        daForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(daForm);
            const daData = {
                studentId: currentUser.student_id,
                subject: formData.get('subject'),
                assignmentTitle: formData.get('assignmentTitle'),
                description: formData.get('description')
            };

            try {
                const response = await fetch('/api/student/da-submission', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(daData)
                });

                const result = await response.json();
                if (result.success) {
                    showMessage('✅ DA submitted successfully!', 'success');
                    daForm.reset();
                    loadDASubmissions();
                } else {
                    showMessage('❌ Error submitting DA', 'error');
                }
            } catch (error) {
                console.error('Error submitting DA:', error);
                showMessage('❌ Network error submitting DA', 'error');
            }
        });
    }
}

// Load My Info
function loadMyInfo() {
    const myInfoContainer = document.getElementById('myInfoContent');
    if (myInfoContainer && currentUser) {
        myInfoContainer.innerHTML = `
            <div class="info-grid">
                <div class="info-item">
                    <label>Student ID:</label>
                    <span>${currentUser.student_id || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <label>Name:</label>
                    <span>${currentUser.name || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <label>Email:</label>
                    <span>${currentUser.email || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <label>Department:</label>
                    <span>${currentUser.department || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <label>Phone:</label>
                    <span>${currentUser.phone || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <label>Hometown:</label>
                    <span>${currentUser.hometown || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <label>Hostel:</label>
                    <span>${currentUser.hostel || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <label>Class 12 %:</label>
                    <span>${currentUser.class_12_percentage || 'N/A'}%</span>
                </div>
                <div class="info-item">
                    <label>Class 10 %:</label>
                    <span>${currentUser.class_10_percentage || 'N/A'}%</span>
                </div>
                <div class="info-item">
                    <label>JEE %:</label>
                    <span>${currentUser.jee_percentage || 'N/A'}%</span>
                </div>
            </div>
        `;
    }
}

// Load Attendance
async function loadAttendance() {
    const tbody = document.getElementById('attendanceTableBody');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="4" class="loading">Loading attendance...</td></tr>';

    try {
        console.log('Loading attendance for student:', currentUser.student_id);
        const response = await fetch(`/api/student/attendance/${currentUser.student_id}`);
        const attendance = await response.json();
        
        console.log('Attendance data received:', attendance);

        if (attendance.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="loading">No attendance records found</td></tr>';
            return;
        }

        tbody.innerHTML = attendance.map(record => `
            <tr>
                <td>${record.subject}</td>
                <td>${record.date}</td>
                <td><span class="status ${record.status.toLowerCase()}">${record.status}</span></td>
                <td>${record.marked_by}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading attendance:', error);
        tbody.innerHTML = '<tr><td colspan="4" class="loading">Error loading attendance</td></tr>';
    }
}

// Load Marks
async function loadMarks() {
    const tbody = document.getElementById('marksTableBody');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="6" class="loading">Loading marks...</td></tr>';

    try {
        console.log('Loading marks for student:', currentUser.student_id);
        const response = await fetch(`/api/student/marks/${currentUser.student_id}`);
        const marks = await response.json();
        
        console.log('Marks data received:', marks);

        if (marks.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="loading">No marks records found</td></tr>';
            return;
        }

        tbody.innerHTML = marks.map(record => `
            <tr>
                <td>${record.subject}</td>
                <td>${record.exam_type}</td>
                <td>${record.marks_obtained}</td>
                <td>${record.total_marks}</td>
                <td><span class="grade">${record.grade}</span></td>
                <td>${new Date(record.created_at).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading marks:', error);
        tbody.innerHTML = '<tr><td colspan="6" class="loading">Error loading marks</td></tr>';
    }
}

// Load Exam Venues
async function loadExamVenues() {
    const tbody = document.getElementById('examVenuesTableBody');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="4" class="loading">Loading exam venues...</td></tr>';

    try {
        const response = await fetch('/api/student/exam-venues');
        const venues = await response.json();
        
        console.log('Exam venues data received:', venues);

        if (venues.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="loading">No exam venues found</td></tr>';
            return;
        }

        tbody.innerHTML = venues.map(venue => `
            <tr>
                <td>${venue.subject}</td>
                <td>${venue.exam_date}</td>
                <td>${venue.venue}</td>
                <td>${venue.time}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading exam venues:', error);
        tbody.innerHTML = '<tr><td colspan="4" class="loading">Error loading exam venues</td></tr>';
    }
}

// Load DA Submissions
async function loadDASubmissions() {
    const tbody = document.getElementById('daSubmissionsTableBody');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="5" class="loading">Loading DA submissions...</td></tr>';

    try {
        const response = await fetch(`/api/student/da-submissions/${currentUser.student_id}`);
        const submissions = await response.json();
        
        console.log('DA submissions data received:', submissions);

        if (submissions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="loading">No DA submissions found</td></tr>';
            return;
        }

        tbody.innerHTML = submissions.map(submission => `
            <tr>
                <td>${submission.subject}</td>
                <td>${submission.assignment_title}</td>
                <td>${submission.description || 'N/A'}</td>
                <td>${submission.submission_date}</td>
                <td><span class="status ${submission.status.toLowerCase()}">${submission.status}</span></td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading DA submissions:', error);
        tbody.innerHTML = '<tr><td colspan="5" class="loading">Error loading DA submissions</td></tr>';
    }
}

// Refresh functions
function refreshAttendance() {
    loadAttendance();
    showMessage('Attendance refreshed', 'success');
}

function refreshMarks() {
    loadMarks();
    showMessage('Marks refreshed', 'success');
}

function refreshExamVenues() {
    loadExamVenues();
    showMessage('Exam venues refreshed', 'success');
}

function refreshDASubmissions() {
    loadDASubmissions();
    showMessage('DA submissions refreshed', 'success');
}

// Utility function for messages
function showMessage(message, type) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());

    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Add to page
    document.body.appendChild(messageDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}
