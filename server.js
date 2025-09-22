const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
    secret: 'college-portal-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

// Database setup
const db = new sqlite3.Database('./college_portal.db');

// Initialize database tables
db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        student_id TEXT,
        department TEXT,
        phone TEXT,
        hometown TEXT,
        hostel TEXT,
        class_12_percentage REAL,
        class_10_percentage REAL,
        jee_percentage REAL,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Student registration requests table
    db.run(`CREATE TABLE IF NOT EXISTS student_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        student_id TEXT UNIQUE NOT NULL,
        department TEXT NOT NULL,
        phone TEXT NOT NULL,
        hometown TEXT NOT NULL,
        hostel TEXT,
        class_12_percentage REAL NOT NULL,
        class_10_percentage REAL NOT NULL,
        jee_percentage REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Attendance table
    db.run(`CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id TEXT NOT NULL,
        subject TEXT NOT NULL,
        date TEXT NOT NULL,
        status TEXT NOT NULL,
        marked_by TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Marks table
    db.run(`CREATE TABLE IF NOT EXISTS marks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id TEXT NOT NULL,
        subject TEXT NOT NULL,
        exam_type TEXT NOT NULL,
        marks_obtained INTEGER NOT NULL,
        total_marks INTEGER NOT NULL,
        grade TEXT,
        updated_by TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Exam venues table
    db.run(`CREATE TABLE IF NOT EXISTS exam_venues (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subject TEXT NOT NULL,
        exam_date TEXT NOT NULL,
        venue TEXT NOT NULL,
        time TEXT NOT NULL,
        created_by TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // DA (Daily Assignment) submissions table
    db.run(`CREATE TABLE IF NOT EXISTS da_submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id TEXT NOT NULL,
        subject TEXT NOT NULL,
        assignment_title TEXT NOT NULL,
        description TEXT,
        submission_date TEXT NOT NULL,
        status TEXT DEFAULT 'submitted',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Insert sample data
    const hashedPassword = bcrypt.hashSync('password123', 10);
    
    // Sample users including Aishwarya Tripathi
    db.run(`INSERT OR IGNORE INTO users (username, password, role, name, email, student_id, department, phone, hometown, hostel, class_12_percentage, class_10_percentage, jee_percentage) VALUES 
        ('aishwarya', ?, 'student', 'Aishwarya Tripathi', 'aishwarya@college.edu', 'STU001', 'Computer Science', '9336689217', 'Lucknow', 'R Block', 92.0, 95.0, 94.8),
        ('student1', ?, 'student', 'John Doe', 'john@college.edu', 'STU002', 'Computer Science', '9876543210', 'Delhi', 'A Block', 85.0, 90.0, 88.5),
        ('faculty1', ?, 'faculty', 'Dr. Jane Smith', 'jane@college.edu', 'FAC001', 'Computer Science', '9876543211', 'Mumbai', NULL, NULL, NULL, NULL),
        ('dean1', ?, 'dean', 'Prof. Robert Johnson', 'robert@college.edu', 'DEAN001', 'Computer Science', '9876543212', 'Bangalore', NULL, NULL, NULL, NULL)`, [hashedPassword, hashedPassword, hashedPassword, hashedPassword]);
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.get('/student-register', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'student-register.html'));
});

app.get('/student-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'student-dashboard.html'));
});

app.get('/faculty-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'faculty-dashboard.html'));
});

app.get('/dean-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'dean-dashboard.html'));
});

// API Routes
app.post('/api/login', (req, res) => {
    const { username, password, role } = req.body;
    
    db.get('SELECT * FROM users WHERE username = ? AND role = ?', [username, role], (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        if (!bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        req.session.user = user;
        res.json({ 
            success: true, 
            user: { 
                id: user.id, 
                name: user.name, 
                role: user.role, 
                student_id: user.student_id,
                department: user.department,
                phone: user.phone,
                hometown: user.hometown,
                hostel: user.hostel,
                class_12_percentage: user.class_12_percentage,
                class_10_percentage: user.class_10_percentage,
                jee_percentage: user.jee_percentage
            } 
        });
    });
});

app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// Student registration
app.post('/api/student/register', (req, res) => {
    const { username, password, name, email, studentId, department, phone, hometown, hostel, class12, class10, jee } = req.body;
    
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    db.run('INSERT INTO student_requests (username, password, name, email, student_id, department, phone, hometown, hostel, class_12_percentage, class_10_percentage, jee_percentage) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [username, hashedPassword, name, email, studentId, department, phone, hometown, hostel, class12, class10, jee], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Registration failed. Username or Student ID might already exist.' });
        }
        res.json({ success: true, id: this.lastID });
    });
});

// Get student registration requests (for Dean/HOD)
app.get('/api/dean/student-requests', (req, res) => {
    db.all('SELECT * FROM student_requests WHERE status = "pending" ORDER BY created_at DESC', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
    });
});

// Approve student registration
app.post('/api/dean/approve-student/:id', (req, res) => {
    const { id } = req.params;
    
    db.get('SELECT * FROM student_requests WHERE id = ?', [id], (err, request) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (!request) {
            return res.status(404).json({ error: 'Request not found' });
        }
        
        // Insert into users table
        db.run('INSERT INTO users (username, password, role, name, email, student_id, department, phone, hometown, hostel, class_12_percentage, class_10_percentage, jee_percentage) VALUES (?, ?, "student", ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [request.username, request.password, request.name, request.email, request.student_id, request.department, request.phone, request.hometown, request.hostel, request.class_12_percentage, request.class_10_percentage, request.jee_percentage], function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to approve student' });
            }
            
            // Update request status
            db.run('UPDATE student_requests SET status = "approved" WHERE id = ?', [id], (err) => {
                if (err) {
                    return res.status(500).json({ error: 'Failed to update request status' });
                }
                res.json({ success: true });
            });
        });
    });
});

// Reject student registration
app.post('/api/dean/reject-student/:id', (req, res) => {
    const { id } = req.params;
    
    db.run('UPDATE student_requests SET status = "rejected" WHERE id = ?', [id], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ success: true });
    });
});

// Remove student (Dean/HOD)
app.post('/api/dean/remove-student/:studentId', (req, res) => {
    const { studentId } = req.params;
    
    db.run('UPDATE users SET status = "inactive" WHERE student_id = ? AND role = "student"', [studentId], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ success: true });
    });
});

// Student API routes
app.get('/api/student/attendance/:studentId', (req, res) => {
    const { studentId } = req.params;
    console.log('Fetching attendance for student:', studentId);
    db.all('SELECT * FROM attendance WHERE student_id = ? ORDER BY date DESC', [studentId], (err, rows) => {
        if (err) {
            console.error('Database error fetching attendance:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        console.log('Attendance records found:', rows.length);
        res.json(rows);
    });
});

app.get('/api/student/marks/:studentId', (req, res) => {
    const { studentId } = req.params;
    console.log('Fetching marks for student:', studentId);
    db.all('SELECT * FROM marks WHERE student_id = ? ORDER BY created_at DESC', [studentId], (err, rows) => {
        if (err) {
            console.error('Database error fetching marks:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        console.log('Marks records found:', rows.length);
        res.json(rows);
    });
});

app.get('/api/student/exam-venues', (req, res) => {
    db.all('SELECT * FROM exam_venues ORDER BY exam_date ASC', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
    });
});

app.post('/api/student/da-submission', (req, res) => {
    const { studentId, subject, assignmentTitle, description } = req.body;
    const submissionDate = new Date().toISOString().split('T')[0];
    
    db.run('INSERT INTO da_submissions (student_id, subject, assignment_title, description, submission_date) VALUES (?, ?, ?, ?, ?)',
        [studentId, subject, assignmentTitle, description, submissionDate], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ success: true, id: this.lastID });
    });
});

app.get('/api/student/da-submissions/:studentId', (req, res) => {
    const { studentId } = req.params;
    db.all('SELECT * FROM da_submissions WHERE student_id = ? ORDER BY submission_date DESC', [studentId], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
    });
});

// Faculty API routes
app.post('/api/faculty/update-attendance', (req, res) => {
    const { studentId, subject, date, status, markedBy } = req.body;
    
    console.log('Updating attendance:', { studentId, subject, date, status, markedBy });
    
    db.run('INSERT INTO attendance (student_id, subject, date, status, marked_by) VALUES (?, ?, ?, ?, ?)',
        [studentId, subject, date, status, markedBy], function(err) {
        if (err) {
            console.error('Database error updating attendance:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        console.log('Attendance updated successfully, ID:', this.lastID);
        res.json({ success: true, id: this.lastID });
    });
});

app.post('/api/faculty/update-marks', (req, res) => {
    const { studentId, subject, examType, marksObtained, totalMarks, grade, updatedBy } = req.body;
    
    console.log('Updating marks:', { studentId, subject, examType, marksObtained, totalMarks, grade, updatedBy });
    
    db.run('INSERT INTO marks (student_id, subject, exam_type, marks_obtained, total_marks, grade, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [studentId, subject, examType, marksObtained, totalMarks, grade, updatedBy], function(err) {
        if (err) {
            console.error('Database error updating marks:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        console.log('Marks updated successfully, ID:', this.lastID);
        res.json({ success: true, id: this.lastID });
    });
});

app.get('/api/faculty/students', (req, res) => {
    db.all('SELECT * FROM users WHERE role = "student" AND status = "active"', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
    });
});

// Dean/HOD API routes
app.post('/api/dean/create-exam-venue', (req, res) => {
    const { subject, examDate, venue, time, createdBy } = req.body;
    
    db.run('INSERT INTO exam_venues (subject, exam_date, venue, time, created_by) VALUES (?, ?, ?, ?, ?)',
        [subject, examDate, venue, time, createdBy], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ success: true, id: this.lastID });
    });
});

app.get('/api/dean/all-attendance', (req, res) => {
    db.all('SELECT a.*, u.name as student_name FROM attendance a JOIN users u ON a.student_id = u.student_id WHERE u.status = "active" ORDER BY a.date DESC', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
    });
});

app.get('/api/dean/all-marks', (req, res) => {
    db.all('SELECT m.*, u.name as student_name FROM marks m JOIN users u ON m.student_id = u.student_id WHERE u.status = "active" ORDER BY m.created_at DESC', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`College Portal server running on http://localhost:${PORT}`);
});
