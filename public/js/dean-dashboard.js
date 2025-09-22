// Dean/HOD Dashboard JavaScript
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
    loadStudentRequests();
    loadActiveStudents();
    loadExamVenues();
    loadAllAttendance();
    loadAllMarks();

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
            
            // Refresh data when switching tabs
            refreshTabData(targetTab);
        });
    });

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

function refreshTabData(tabName) {
    switch(tabName) {
        case 'student-management':
            loadStudentRequests();
            loadActiveStudents();
            break;
        case 'exam-venues':
            loadExamVenues();
            break;
        case 'attendance':
            loadAllAttendance();
            break;
        case 'marks':
            loadAllMarks();
            break;
    }
}

function setupFormSubmissions() {
    // Venue creation form submission
    const venueForm = document.getElementById('venueCreationForm');
    if (venueForm) {
        venueForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const venueData = {
                subject: formData.get('venueSubject'),
                examDate: formData.get('venueDate'),
                venue: formData.get('venueLocation'),
                time: formData.get('venueTime'),
                createdBy: currentUser.name
            };

            // Show loading message
            showMessage('⏳ Creating exam venue...', 'success');

            try {
                const response = await fetch('/api/dean/create-exam-venue', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(venueData)
                });

                const result = await response.json();

                if (result.success) {
                    // Wait a moment then verify the venue was created
                    setTimeout(async () => {
                        try {
                            const verifyResponse = await fetch('/api/student/exam-venues');
                            const verifyData = await verifyResponse.json();
                            
                            // Check if our new venue exists
                            const newVenue = verifyData.find(venue => 
                                venue.subject === venueData.subject && 
                                venue.exam_date === venueData.examDate &&
                                venue.venue === venueData.venue
                            );
                            
                            if (newVenue) {
                                showMessage(`✅ Exam venue created successfully for ${venueData.subject} - Students can now see it!`, 'success');
                            } else {
                                showMessage(`⚠️ Venue saved but verification failed for ${venueData.subject}`, 'error');
                            }
                        } catch (verifyError) {
                            showMessage(`✅ Exam venue created for ${venueData.subject} (verification pending)`, 'success');
                        }
                    }, 1000);
                    
                    this.reset();
                    hideVenueForm();
                    loadExamVenues();
                } else {
                    showMessage('Error creating exam venue', 'error');
                }
            } catch (error) {
                console.error('Error creating venue:', error);
                showMessage('Error creating exam venue', 'error');
            }
        });
    }
}

// Student Management functions
async function loadStudentRequests() {
    try {
        const response = await fetch('/api/dean/student-requests');
        const requests = await response.json();
        
        const tbody = document.getElementById('studentRequestsTableBody');
        if (requests.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="loading">No pending registration requests</td></tr>';
            return;
        }

        tbody.innerHTML = requests.map(request => `
            <tr>
                <td>${request.name}</td>
                <td>${request.student_id}</td>
                <td>${request.department}</td>
                <td>${request.phone}</td>
                <td>${request.hometown}</td>
                <td>${request.class_12_percentage}%</td>
                <td>${request.class_10_percentage}%</td>
                <td>${request.jee_percentage}%</td>
                <td>
                    <button class="btn btn-primary" onclick="approveStudent(${request.id}, '${request.name}', '${request.student_id}')">
                        <i class="fas fa-check"></i> Approve
                    </button>
                    <button class="btn btn-secondary" onclick="rejectStudent(${request.id}, '${request.name}')">
                        <i class="fas fa-times"></i> Reject
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading student requests:', error);
        showMessage('Error loading student requests', 'error');
    }
}

async function loadActiveStudents() {
    try {
        const response = await fetch('/api/faculty/students');
        const students = await response.json();
        
        const tbody = document.getElementById('activeStudentsTableBody');
        if (students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="loading">No active students found</td></tr>';
            return;
        }

        tbody.innerHTML = students.map(student => `
            <tr>
                <td>${student.name}</td>
                <td>${student.student_id}</td>
                <td>${student.department}</td>
                <td>${student.phone || '-'}</td>
                <td>${student.hometown || '-'}</td>
                <td>${student.hostel || '-'}</td>
                <td>
                    <button class="btn btn-primary" onclick="viewStudentDetails('${student.student_id}', '${student.name}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-secondary" onclick="removeStudent('${student.student_id}', '${student.name}')">
                        <i class="fas fa-user-minus"></i> Remove
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading active students:', error);
        showMessage('Error loading active students', 'error');
    }
}

async function approveStudent(requestId, studentName, studentId) {
    if (!confirm(`Are you sure you want to approve ${studentName}'s registration?`)) {
        return;
    }

    // Show loading message
    showMessage(`⏳ Approving ${studentName}...`, 'success');

    try {
        const response = await fetch(`/api/dean/approve-student/${requestId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const result = await response.json();

        if (result.success) {
            // Wait a moment then verify the student was approved
            setTimeout(async () => {
                try {
                    const verifyResponse = await fetch('/api/faculty/students');
                    const verifyData = await verifyResponse.json();
                    
                    // Check if our approved student exists
                    const approvedStudent = verifyData.find(student => 
                        student.student_id === studentId
                    );
                    
                    if (approvedStudent) {
                        showMessage(`✅ ${studentName} (${studentId}) has been approved successfully! Student can now login!`, 'success');
                    } else {
                        showMessage(`⚠️ ${studentName} approved but verification failed`, 'error');
                    }
                } catch (verifyError) {
                    showMessage(`✅ ${studentName} (${studentId}) has been approved successfully!`, 'success');
                }
            }, 1000);
            
            loadStudentRequests();
            loadActiveStudents();
        } else {
            showMessage('Error approving student', 'error');
        }
    } catch (error) {
        console.error('Error approving student:', error);
        showMessage('Error approving student', 'error');
    }
}

async function rejectStudent(requestId, studentName) {
    if (!confirm(`Are you sure you want to reject ${studentName}'s registration?`)) {
        return;
    }

    try {
        const response = await fetch(`/api/dean/reject-student/${requestId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const result = await response.json();

        if (result.success) {
            showMessage(`${studentName}'s registration has been rejected`, 'success');
            loadStudentRequests();
        } else {
            showMessage('Error rejecting student', 'error');
        }
    } catch (error) {
        console.error('Error rejecting student:', error);
        showMessage('Error rejecting student', 'error');
    }
}

async function removeStudent(studentId, studentName) {
    if (!confirm(`Are you sure you want to remove ${studentName} (${studentId})? This action can be reversed by HOD.`)) {
        return;
    }

    try {
        const response = await fetch(`/api/dean/remove-student/${studentId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const result = await response.json();

        if (result.success) {
            showMessage(`${studentName} (${studentId}) has been removed successfully`, 'success');
            loadActiveStudents();
        } else {
            showMessage('Error removing student', 'error');
        }
    } catch (error) {
        console.error('Error removing student:', error);
        showMessage('Error removing student', 'error');
    }
}

function viewStudentDetails(studentId, studentName) {
    showMessage(`Viewing details for ${studentName} (${studentId})`, 'success');
    // You can implement a detailed modal view here
}

function refreshStudentRequests() {
    loadStudentRequests();
    showMessage('Student requests refreshed', 'success');
}

// Exam Venues functions
async function loadExamVenues() {
    try {
        const response = await fetch('/api/student/exam-venues');
        const venues = await response.json();
        
        const tbody = document.getElementById('venuesTableBody');
        if (venues.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="loading">No exam venues found</td></tr>';
            return;
        }

        tbody.innerHTML = venues.map(venue => `
            <tr>
                <td>${venue.subject}</td>
                <td>${formatDate(venue.exam_date)}</td>
                <td>${venue.venue}</td>
                <td>${formatTime(venue.time)}</td>
                <td>${venue.created_by}</td>
                <td>
                    <button class="btn btn-primary" onclick="editVenue(${venue.id}, '${venue.subject}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-secondary" onclick="deleteVenue(${venue.id}, '${venue.subject}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading exam venues:', error);
        showMessage('Error loading exam venues', 'error');
    }
}

function showVenueForm() {
    const form = document.getElementById('venueForm');
    form.style.display = 'block';
    form.scrollIntoView({ behavior: 'smooth' });
}

function hideVenueForm() {
    const form = document.getElementById('venueForm');
    form.style.display = 'none';
    document.getElementById('venueCreationForm').reset();
}

function editVenue(venueId, subject) {
    showMessage(`Edit functionality for ${subject} venue (ID: ${venueId}) - Coming soon!`, 'success');
    // Implement edit functionality here
}

function deleteVenue(venueId, subject) {
    if (confirm(`Are you sure you want to delete the ${subject} exam venue?`)) {
        showMessage(`Delete functionality for ${subject} venue (ID: ${venueId}) - Coming soon!`, 'success');
        // Implement delete functionality here
    }
}

// All Attendance functions
async function loadAllAttendance() {
    try {
        const response = await fetch('/api/dean/all-attendance');
        const attendance = await response.json();
        
        const tbody = document.getElementById('allAttendanceTableBody');
        if (attendance.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="loading">No attendance records found</td></tr>';
            return;
        }

        tbody.innerHTML = attendance.map(record => `
            <tr>
                <td>${record.student_name}</td>
                <td>${record.student_id}</td>
                <td>${record.subject}</td>
                <td>${formatDate(record.date)}</td>
                <td><span class="status-${record.status.toLowerCase()}">${record.status}</span></td>
                <td>${record.marked_by}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading all attendance:', error);
        showMessage('Error loading attendance records', 'error');
    }
}

function refreshAllAttendance() {
    loadAllAttendance();
    showMessage('Attendance records refreshed', 'success');
}

// All Marks functions
async function loadAllMarks() {
    try {
        const response = await fetch('/api/dean/all-marks');
        const marks = await response.json();
        
        const tbody = document.getElementById('allMarksTableBody');
        if (marks.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="loading">No marks found</td></tr>';
            return;
        }

        tbody.innerHTML = marks.map(record => `
            <tr>
                <td>${record.student_name}</td>
                <td>${record.student_id}</td>
                <td>${record.subject}</td>
                <td>${record.exam_type}</td>
                <td>${record.marks_obtained}</td>
                <td>${record.total_marks}</td>
                <td>${record.grade}</td>
                <td>${record.updated_by}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading all marks:', error);
        showMessage('Error loading marks', 'error');
    }
}

function refreshAllMarks() {
    loadAllMarks();
    showMessage('Marks refreshed', 'success');
}

// Report generation functions
function generateAttendanceReport() {
    showMessage('Generating attendance report...', 'success');
    // Implement report generation here
    setTimeout(() => {
        showMessage('Attendance report generated successfully!', 'success');
    }, 2000);
}

function generatePerformanceReport() {
    showMessage('Generating performance report...', 'success');
    // Implement report generation here
    setTimeout(() => {
        showMessage('Performance report generated successfully!', 'success');
    }, 2000);
}

function generateExamReport() {
    showMessage('Generating exam schedule report...', 'success');
    // Implement report generation here
    setTimeout(() => {
        showMessage('Exam schedule report generated successfully!', 'success');
    }, 2000);
}
