# 🎓 College Web Portal - Apple-Inspired Design

A comprehensive, modern college management system with separate dashboards for Students, Faculty, and Dean/HOD featuring real-time data synchronization and Apple-inspired UI design.

## ✨ Features

### 🏠 Landing Page
- **Apple-inspired modern design** with glassmorphism effects
- Gradient backgrounds and smooth animations
- Feature overview cards with hover effects
- Responsive design for all devices
- Smooth scrolling navigation

### 🔐 Advanced Login System
- **3 Different Login Options:**
  - **Student Login** - Access academic records, attendance, marks, and exam venues
  - **Faculty Login** - Update student marks, manage attendance, view student lists
  - **Dean/HOD Login** - Administrative access, exam venue management, student approval
- **Auto-fill demo credentials** for easy testing
- **Role-based authentication** with secure session management

### 👨‍🎓 Student Dashboard
- **📊 My Info Section** - Complete personal and academic profile
  - Personal information (Name, ID, Email, Phone, Hometown, Hostel)
  - Academic performance with animated progress bars
  - Class 12: 92%, Class 10: 95%, JEE: 94.8%
  - Department information and status
- **📅 Attendance Tracking** - View attendance records across all subjects
- **📈 Academic Marks** - Check grades and performance
- **📝 DA Submission** - Submit daily assignments with descriptions
- **🏛️ Exam Venues** - View exam schedules and venue information
- **Real-time updates** from faculty and dean actions

### 👨‍🏫 Faculty Dashboard
- **📝 Update Attendance** - Mark student attendance for different subjects
- **📊 Update Marks** - Record student performance and grades
- **👥 Student Management** - View and manage student information
- **Auto-grade calculation** based on marks
- **Bulk operations** support

### 👨‍💼 Dean/HOD Dashboard
- **👥 Student Management**
  - Approve/reject new student registrations
  - View and manage active students
  - Remove students (with confirmation)
- **🏛️ Exam Venue Management** - Create and manage exam venues and schedules
- **📊 Comprehensive Reports** - Generate attendance and performance reports
- **👀 Oversight Access** - View all student attendance and marks
- **⚙️ Administrative Tools** - Full system oversight and management

### 🆕 Student Registration System
- **📝 Complete Registration Form** with all required fields
- **📊 Academic Performance Tracking** (Class 12, Class 10, JEE percentages)
- **🏠 Personal Information** (Hometown, Hostel, Contact details)
- **⏳ HOD Approval Process** - All registrations require HOD approval
- **✅ Auto-validation** and user-friendly error messages

## 🎨 Design Features

### Apple-Inspired UI
- **Glassmorphism effects** with backdrop blur
- **Smooth animations** and micro-interactions
- **Modern typography** using system fonts
- **Consistent spacing** and visual hierarchy
- **Gradient backgrounds** and subtle shadows
- **Responsive grid layouts**

### Color Scheme
- **Primary:** #007AFF (Apple Blue)
- **Secondary:** #5856D6 (Purple)
- **Success:** #34C759 (Green)
- **Warning:** #FF9500 (Orange)
- **Error:** #FF3B30 (Red)

## 🛠️ Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Node.js, Express.js
- **Database:** SQLite3
- **Authentication:** Session-based with bcrypt password hashing
- **Styling:** Custom CSS with Apple-inspired design
- **Icons:** Font Awesome 6.0
- **Animations:** CSS3 transitions and keyframes

## 🚀 Installation & Setup

1. **Clone or Download** the project files
2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Start the Server:**
   ```bash
   npm start
   ```

4. **Access the Portal:**
   Open your browser and go to `http://localhost:3000`

## 🔑 Demo Credentials

### Aishwarya Tripathi (Student)
- **Username:** `aishwarya`
- **Password:** `password123`
- **Profile:** Complete with all personal and academic information

### Other Demo Accounts
- **John Doe (Student):** `student1` / `password123`
- **Faculty:** `faculty1` / `password123`
- **Dean/HOD:** `dean1` / `password123`

## 📱 Project Structure

```
college-portal/
├── public/
│   ├── css/
│   │   └── style.css          # Apple-inspired stylesheet
│   └── js/
│       ├── main.js            # Common JavaScript functions
│       ├── login.js           # Login page functionality
│       ├── student-register.js # Student registration
│       ├── student-dashboard.js
│       ├── faculty-dashboard.js
│       └── dean-dashboard.js
├── views/
│   ├── index.html             # Landing page
│   ├── login.html             # Login page
│   ├── student-register.html  # Student registration
│   ├── student-dashboard.html
│   ├── faculty-dashboard.html
│   └── dean-dashboard.html
├── server.js                  # Main server file
├── package.json              # Dependencies
└── college_portal.db         # SQLite database (auto-created)
```

## 🎯 Key Features

### 🔄 Real-time Data Synchronization
- Faculty updates are immediately reflected in student dashboards
- Dean/HOD actions affect all user views
- Live data updates without page refresh

### 📱 Responsive Design
- Mobile-first approach
- Adaptive layouts for all screen sizes
- Touch-friendly navigation
- Apple-inspired interface elements

### 🎨 Modern UI/UX
- Glassmorphism and backdrop blur effects
- Smooth animations and transitions
- Intuitive tab-based navigation
- Status indicators and visual feedback
- Professional Apple-inspired color scheme

### 🔒 Secure Authentication
- Password hashing with bcrypt
- Session-based authentication
- Role-based access control
- Secure API endpoints

### 📊 Comprehensive Data Management
- Student registration and approval system
- Attendance tracking and analytics
- Academic performance monitoring
- Exam schedule management
- Administrative oversight tools

## 🗄️ Database Schema

### Users Table
- User authentication and role management
- Complete student profiles with academic information
- Personal details (phone, hometown, hostel)

### Student Requests Table
- Pending student registrations
- HOD approval workflow
- Complete academic and personal information

### Attendance Table
- Student attendance tracking
- Subject-wise attendance records
- Faculty marking system

### Marks Table
- Academic performance tracking
- Grade calculation and storage
- Exam type categorization

### Exam Venues Table
- Exam schedule management
- Venue and time coordination
- Dean/HOD oversight

### DA Submissions Table
- Daily assignment tracking
- Student submission management
- Assignment status monitoring

## 🎮 Usage Instructions

1. **Start with the Landing Page** - Overview of portal features
2. **Login** - Select your role and enter credentials (auto-fill available)
3. **Navigate** - Use tab-based navigation in dashboards
4. **Manage Data** - Faculty and Dean can update information
5. **View Updates** - Students see real-time updates from faculty/dean actions
6. **Register New Students** - Use the registration form for new students
7. **Approve Students** - HOD can approve/reject student registrations

## 🔧 API Endpoints

### Authentication
- `POST /api/login` - User login
- `POST /api/logout` - User logout

### Student Registration
- `POST /api/student/register` - Submit registration request
- `GET /api/dean/student-requests` - Get pending requests
- `POST /api/dean/approve-student/:id` - Approve student
- `POST /api/dean/reject-student/:id` - Reject student
- `POST /api/dean/remove-student/:studentId` - Remove student

### Student APIs
- `GET /api/student/attendance/:studentId` - Get attendance records
- `GET /api/student/marks/:studentId` - Get academic marks
- `GET /api/student/exam-venues` - Get exam venues
- `POST /api/student/da-submission` - Submit daily assignment
- `GET /api/student/da-submissions/:studentId` - Get DA submissions

### Faculty APIs
- `POST /api/faculty/update-attendance` - Update student attendance
- `POST /api/faculty/update-marks` - Update student marks
- `GET /api/faculty/students` - Get student list

### Dean/HOD APIs
- `POST /api/dean/create-exam-venue` - Create exam venue
- `GET /api/dean/all-attendance` - Get all attendance records
- `GET /api/dean/all-marks` - Get all marks records

## 🌟 Special Features

### Aishwarya Tripathi Profile
- **Complete student profile** with all personal information
- **Academic performance:** Class 12: 92%, Class 10: 95%, JEE: 94.8%
- **Personal details:** Phone: 9336689217, Hometown: Lucknow, Hostel: R Block
- **Animated progress bars** showing academic achievements

### Student Registration Workflow
1. **Student fills registration form** with all required information
2. **System validates** all data and creates pending request
3. **HOD reviews** and approves/rejects the request
4. **Approved students** are added to the active users table
5. **Students can login** and access their dashboard

### Modern Design Elements
- **Glassmorphism cards** with backdrop blur
- **Gradient backgrounds** and smooth transitions
- **Apple-style buttons** with hover effects
- **Animated progress bars** for academic performance
- **Responsive grid layouts** for all screen sizes
- **Smooth scrolling** and micro-interactions

## 🚀 Development

To run in development mode with auto-restart:
```bash
npm run dev
```

## 🌐 Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 🔮 Future Enhancements

- Email notifications for approvals
- File upload for assignments
- Advanced reporting with charts
- Mobile app integration
- Real-time chat system
- Calendar integration
- Push notifications
- Advanced analytics dashboard

## 📞 Support

For technical support or questions about the college portal, please contact the development team.

---

**College Portal v2.0** - Built with ❤️ for educational institutions

*Featuring Apple-inspired design and comprehensive academic management*
