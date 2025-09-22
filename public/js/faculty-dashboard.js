// Faculty Dashboard JavaScript
let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
    console.log('Faculty dashboard loaded');
    
    // Check if user is logged in
    const userData = sessionStorage.getItem('user');
    if (!userData) {
        window.location.href = '/login';
        return;
    }

    currentUser = JSON.parse(userData);
    console.log('Current user:', currentUser);
    
    // Update user info in navbar
    const userInfo = document.getElementById('userInfo');
    if (userInfo) {
        userInfo.textContent = `Welcome, ${currentUser.name}`;
    }

    // Initialize dashboard
    initializeDashboard();
    loadStudents();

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

function setupFormSubmissions() {
    console.log('Setting up form submissions');
    
    // Attendance form submission
    const attendanceForm = document.getElementById('attendanceForm');
    console.log('Attendance form found:', attendanceForm);
    
    if (attendanceForm) {
        attendanceForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('Attendance form submitted');
            
            // Get form data manually
            const studentId = document.getElementById('attendanceStudent').value;
            const subject = document.getElementById('attendanceSubject').value;
            const date = document.getElementById('attendanceDate').value;
            const status = document.getElementById('attendanceStatus').value;
            
            console.log('Form data:', { studentId, subject, date, status });
            
            if (!studentId || !subject || !date || !status) {
                showMessage('❌ Please fill in all fields', 'error');
                return;
            }
            
            const attendanceData = {
                studentId: studentId,
                subject: subject,
                date: date,
                status: status,
                markedBy: currentUser.name
            };

            console.log('Submitting attendance:', attendanceData);

            // Show loading message
            showMessage('⏳ Updating attendance...', 'success');

            try {
                const response = await fetch('/api/faculty/update-attendance', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(attendanceData)
                });

                const result = await response.json();
                console.log('Attendance response:', result);

                if (result.success) {
                    // Wait a moment then verify the data was saved
                    setTimeout(async () => {
                        try {
                            const verifyResponse = await fetch(`/api/student/attendance/${attendanceData.studentId}`);
                            const verifyData = await verifyResponse.json();
                            
                            // Check if our new record exists
                            const newRecord = verifyData.find(record => 
                                record.subject === attendanceData.subject && 
                                record.date === attendanceData.date &&
                                record.status === attendanceData.status
                            );
                            
                            if (newRecord) {
                                showMessage(`✅ Attendance updated successfully for Student ID: ${attendanceData.studentId} - Student portal updated!`, 'success');
                            } else {
                                showMessage(`⚠️ Attendance saved but verification failed for Student ID: ${attendanceData.studentId}`, 'error');
                            }
                        } catch (verifyError) {
                            showMessage(`✅ Attendance updated for Student ID: ${attendanceData.studentId} (verification pending)`, 'success');
                        }
                    }, 1000);
                    
                    // Reset form
                    attendanceForm.reset();
                    // Set today's date again
                    document.getElementById('attendanceDate').value = new Date().toISOString().split('T')[0];
                } else {
                    showMessage('❌ Error updating attendance: ' + (result.error || 'Unknown error'), 'error');
                }
            } catch (error) {
                console.error('Error updating attendance:', error);
                showMessage('❌ Network error updating attendance', 'error');
            }
        });
    }

    // Marks form submission
    const marksForm = document.getElementById('marksForm');
    console.log('Marks form found:', marksForm);
    
    if (marksForm) {
        marksForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('Marks form submitted');
            
            // Get form data manually
            const studentId = document.getElementById('marksStudent').value;
            const subject = document.getElementById('marksSubject').value;
            const examType = document.getElementById('examType').value;
            const marksObtained = parseInt(document.getElementById('marksObtained').value);
            const totalMarks = parseInt(document.getElementById('totalMarks').value);
            const grade = document.getElementById('grade').value;
            
            console.log('Marks form data:', { studentId, subject, examType, marksObtained, totalMarks, grade });
            
            if (!studentId || !subject || !examType || !marksObtained || !totalMarks || !grade) {
                showMessage('❌ Please fill in all fields', 'error');
                return;
            }
            
            const marksData = {
                studentId: studentId,
                subject: subject,
                examType: examType,
                marksObtained: marksObtained,
                totalMarks: totalMarks,
                grade: grade,
                updatedBy: currentUser.name
            };

            console.log('Submitting marks:', marksData);

            // Show loading message
            showMessage('⏳ Updating marks...', 'success');

            try {
                const response = await fetch('/api/faculty/update-marks', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(marksData)
                });

                const result = await response.json();
                console.log('Marks response:', result);

                if (result.success) {
                    // Wait a moment then verify the data was saved
                    setTimeout(async () => {
                        try {
                            const verifyResponse = await fetch(`/api/student/marks/${marksData.studentId}`);
                            const verifyData = await verifyResponse.json();
                            
                            // Check if our new record exists
                            const newRecord = verifyData.find(record => 
                                record.subject === marksData.subject && 
                                record.exam_type === marksData.examType &&
                                record.marks_obtained === marksData.marksObtained
                            );
                            
                            if (newRecord) {
                                showMessage(`✅ Marks updated successfully for Student ID: ${marksData.studentId} - Student portal updated!`, 'success');
                            } else {
                                showMessage(`⚠️ Marks saved but verification failed for Student ID: ${marksData.studentId}`, 'error');
                            }
                        } catch (verifyError) {
                            showMessage(`✅ Marks updated for Student ID: ${marksData.studentId} (verification pending)`, 'success');
                        }
                    }, 1000);
                    
                    // Reset form
                    marksForm.reset();
                } else {
                    showMessage('❌ Error updating marks: ' + (result.error || 'Unknown error'), 'error');
                }
            } catch (error) {
                console.error('Error updating marks:', error);
                showMessage('❌ Network error updating marks', 'error');
            }
        });
    }
}

// Load students for dropdowns
async function loadStudents() {
    try {
        console.log('Loading students...');
        const response = await fetch('/api/faculty/students');
        const students = await response.json();
        
        console.log('Loaded students:', students);
        
        // Populate student dropdowns
        const studentDropdowns = document.querySelectorAll('select[id$="Student"]');
        studentDropdowns.forEach(dropdown => {
            dropdown.innerHTML = '<option value="">Select Student</option>' +
                students.map(student => 
                    `<option value="${student.student_id}">${student.name} (${student.student_id})</option>`
                ).join('');
        });

        // Populate students table
        const tbody = document.getElementById('studentsTableBody');
        if (students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="loading">No students found</td></tr>';
            return;
        }

        tbody.innerHTML = students.map(student => `
            <tr>
                <td>${student.student_id}</td>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.department}</td>
                <td>
                    <button class="btn btn-primary" onclick="viewStudentDetails('${student.student_id}')">
                        View Details
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading students:', error);
        showMessage('Error loading students', 'error');
    }
}

function refreshStudents() {
    loadStudents();
    showMessage('Student list refreshed', 'success');
}

function viewStudentDetails(studentId) {
    showMessage(`Viewing details for student: ${studentId}`, 'success');
    // You can implement a modal or detailed view here
}

// Auto-calculate grade based on marks
document.addEventListener('input', function(e) {
    if (e.target.id === 'marksObtained' || e.target.id === 'totalMarks') {
        const marksObtained = parseFloat(document.getElementById('marksObtained').value) || 0;
        const totalMarks = parseFloat(document.getElementById('totalMarks').value) || 1;
        
        if (marksObtained > 0 && totalMarks > 0) {
            const percentage = (marksObtained / totalMarks) * 100;
            let grade = '';
            
            if (percentage >= 90) grade = 'A+';
            else if (percentage >= 80) grade = 'A';
            else if (percentage >= 70) grade = 'B+';
            else if (percentage >= 60) grade = 'B';
            else if (percentage >= 50) grade = 'C+';
            else if (percentage >= 40) grade = 'C';
            else if (percentage >= 30) grade = 'D';
            else grade = 'F';
            
            document.getElementById('grade').value = grade;
        }
    }
});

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
