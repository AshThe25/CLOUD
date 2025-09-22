const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./college_portal.db');

console.log('Adding sample data...');

// Add sample attendance records
const attendanceData = [
    ['STU001', 'Mathematics', '2024-01-15', 'Present', 'Dr. Jane Smith'],
    ['STU001', 'Physics', '2024-01-15', 'Present', 'Dr. Jane Smith'],
    ['STU001', 'Chemistry', '2024-01-15', 'Present', 'Dr. Jane Smith'],
    ['STU001', 'Mathematics', '2024-01-16', 'Present', 'Dr. Jane Smith'],
    ['STU001', 'Physics', '2024-01-16', 'Absent', 'Dr. Jane Smith'],
    ['STU001', 'Chemistry', '2024-01-16', 'Present', 'Dr. Jane Smith']
];

attendanceData.forEach(([studentId, subject, date, status, markedBy]) => {
    db.run('INSERT OR IGNORE INTO attendance (student_id, subject, date, status, marked_by) VALUES (?, ?, ?, ?, ?)',
        [studentId, subject, date, status, markedBy], function(err) {
        if (err) {
            console.error('Error inserting attendance:', err);
        } else {
            console.log('Attendance record inserted:', this.lastID);
        }
    });
});

// Add sample marks records
const marksData = [
    ['STU001', 'Mathematics', 'Midterm', 85, 100, 'A', 'Dr. Jane Smith'],
    ['STU001', 'Physics', 'Midterm', 78, 100, 'B+', 'Dr. Jane Smith'],
    ['STU001', 'Chemistry', 'Midterm', 92, 100, 'A+', 'Dr. Jane Smith'],
    ['STU001', 'Mathematics', 'Quiz', 18, 20, 'A', 'Dr. Jane Smith'],
    ['STU001', 'Physics', 'Quiz', 16, 20, 'B+', 'Dr. Jane Smith'],
    ['STU001', 'Chemistry', 'Quiz', 19, 20, 'A+', 'Dr. Jane Smith']
];

marksData.forEach(([studentId, subject, examType, marksObtained, totalMarks, grade, updatedBy]) => {
    db.run('INSERT OR IGNORE INTO marks (student_id, subject, exam_type, marks_obtained, total_marks, grade, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [studentId, subject, examType, marksObtained, totalMarks, grade, updatedBy], function(err) {
        if (err) {
            console.error('Error inserting marks:', err);
        } else {
            console.log('Marks record inserted:', this.lastID);
        }
    });
});

// Add sample exam venues
const venueData = [
    ['Mathematics', '2024-02-15', 'Hall A', '9:00 AM', 'Prof. Robert Johnson'],
    ['Physics', '2024-02-16', 'Hall B', '10:00 AM', 'Prof. Robert Johnson'],
    ['Chemistry', '2024-02-17', 'Hall C', '11:00 AM', 'Prof. Robert Johnson']
];

venueData.forEach(([subject, examDate, venue, time, createdBy]) => {
    db.run('INSERT OR IGNORE INTO exam_venues (subject, exam_date, venue, time, created_by) VALUES (?, ?, ?, ?, ?)',
        [subject, examDate, venue, time, createdBy], function(err) {
        if (err) {
            console.error('Error inserting venue:', err);
        } else {
            console.log('Venue record inserted:', this.lastID);
        }
    });
});

setTimeout(() => {
    console.log('Sample data added successfully!');
    db.close();
}, 2000);
