// Login page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const roleOptions = document.querySelectorAll('.role-option');
    const loginForm = document.getElementById('loginForm');
    const selectedRoleInput = document.getElementById('selectedRole');

    // Role selection functionality
    roleOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove selected class from all options
            roleOptions.forEach(opt => opt.classList.remove('selected'));
            
            // Add selected class to clicked option
            this.classList.add('selected');
            
            // Set the selected role
            const role = this.getAttribute('data-role');
            selectedRoleInput.value = role;
            
            // Show the login form
            loginForm.style.display = 'block';
            
            // Update form title based on role
            const formTitle = document.querySelector('.login-header h1');
            const roleName = role.charAt(0).toUpperCase() + role.slice(1);
            formTitle.textContent = `Sign in as ${roleName}`;
        });
    });

    // Login form submission
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(loginForm);
        const loginData = {
            username: formData.get('username'),
            password: formData.get('password'),
            role: formData.get('role')
        };

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(loginData)
            });

            const result = await response.json();

            if (result.success) {
                // Store user data in sessionStorage
                sessionStorage.setItem('user', JSON.stringify(result.user));
                
                // Redirect based on role
                switch (result.user.role) {
                    case 'student':
                        window.location.href = '/student-dashboard';
                        break;
                    case 'faculty':
                        window.location.href = '/faculty-dashboard';
                        break;
                    case 'dean':
                        window.location.href = '/dean-dashboard';
                        break;
                    default:
                        showMessage('Invalid role', 'error');
                }
            } else {
                showMessage(result.error || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            showMessage('Network error. Please try again.', 'error');
        }
    });

    // Auto-fill demo credentials when role is selected
    roleOptions.forEach(option => {
        option.addEventListener('click', function() {
            const role = this.getAttribute('data-role');
            const usernameField = document.getElementById('username');
            const passwordField = document.getElementById('password');
            
            // Auto-fill based on role
            switch (role) {
                case 'student':
                    usernameField.value = 'aishwarya';
                    passwordField.value = 'password123';
                    break;
                case 'faculty':
                    usernameField.value = 'faculty1';
                    passwordField.value = 'password123';
                    break;
                case 'dean':
                    usernameField.value = 'dean1';
                    passwordField.value = 'password123';
                    break;
            }
        });
    });
});

// Logout function
async function logout() {
    try {
        await fetch('/api/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        // Clear session storage
        sessionStorage.removeItem('user');
        
        // Redirect to login page
        window.location.href = '/login';
    } catch (error) {
        console.error('Logout error:', error);
        // Still redirect even if logout fails
        window.location.href = '/login';
    }
}
