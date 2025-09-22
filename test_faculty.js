// Test faculty form submission
console.log('Testing faculty form submission...');

// Simulate form data
const attendanceData = {
    studentId: 'STU001',
    subject: 'Mathematics',
    date: '2024-01-20',
    status: 'Present',
    markedBy: 'Dr. Jane Smith'
};

console.log('Submitting attendance:', attendanceData);

fetch('/api/faculty/update-attendance', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify(attendanceData)
})
.then(response => response.json())
.then(result => {
    console.log('Attendance response:', result);
})
.catch(error => {
    console.error('Error:', error);
});
