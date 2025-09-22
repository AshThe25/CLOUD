// Student Registration JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const registrationForm = document.getElementById('registrationForm');

    // Form submission
    registrationForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(registrationForm);
        const registrationData = {
            username: formData.get('username'),
            password: formData.get('password'),
            name: formData.get('name'),
            email: formData.get('email'),
            studentId: formData.get('studentId'),
            department: formData.get('department'),
            phone: formData.get('phone'),
            hometown: formData.get('hometown'),
            hostel: formData.get('hostel'),
            class12: parseFloat(formData.get('class12')),
            class10: parseFloat(formData.get('class10')),
            jee: parseFloat(formData.get('jee'))
        };

        // Validate data
        if (!validateRegistrationData(registrationData)) {
            return;
        }

        try {
            const response = await fetch('/api/student/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(registrationData)
            });

            const result = await response.json();

            if (result.success) {
                showMessage('Registration submitted successfully! Your request will be reviewed by HOD.', 'success');
                registrationForm.reset();
                
                // Redirect to login after 3 seconds
                setTimeout(() => {
                    window.location.href = '/login';
                }, 3000);
            } else {
                showMessage(result.error || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            showMessage('Network error. Please try again.', 'error');
        }
    });

    // Auto-generate username from name
    document.getElementById('name').addEventListener('input', function() {
        const name = this.value.toLowerCase().replace(/\s+/g, '');
        const usernameField = document.getElementById('username');
        if (!usernameField.value) {
            usernameField.value = name;
        }
    });

    // Auto-generate student ID
    document.getElementById('department').addEventListener('change', function() {
        const dept = this.value;
        const studentIdField = document.getElementById('studentId');
        if (dept && !studentIdField.value) {
            const deptCode = dept.substring(0, 3).toUpperCase();
            const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
            studentIdField.value = `${deptCode}${randomNum}`;
        }
    });
});

function validateRegistrationData(data) {
    if (!data.username || data.username.length < 3) {
        showMessage('Username must be at least 3 characters long', 'error');
        return false;
    }
    
    if (!data.password || data.password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return false;
    }
    
    if (!data.email || !isValidEmail(data.email)) {
        showMessage('Please enter a valid email address', 'error');
        return false;
    }
    
    if (!data.studentId || data.studentId.length < 3) {
        showMessage('Please enter a valid student ID', 'error');
        return false;
    }
    
    if (data.class12 < 0 || data.class12 > 100) {
        showMessage('Class 12 percentage must be between 0 and 100', 'error');
        return false;
    }
    
    if (data.class10 < 0 || data.class10 > 100) {
        showMessage('Class 10 percentage must be between 0 and 100', 'error');
        return false;
    }
    
    if (data.jee < 0 || data.jee > 100) {
        showMessage('JEE percentage must be between 0 and 100', 'error');
        return false;
    }
    
    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
