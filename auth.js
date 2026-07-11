// Authentication utilities

class Auth {
    constructor() {
        this.user = this.getUser();
    }

    // Get current user
    getUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    // Check if user is logged in
    isLoggedIn() {
        return !!localStorage.getItem('access_token');
    }

    // Get access token
    getToken() {
        return localStorage.getItem('access_token');
    }

    // Login and save tokens
    setAuthData(accessToken, refreshToken, user) {
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        localStorage.setItem('user', JSON.stringify(user));
        this.user = user;
    }

    // Logout
    logout() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        this.user = null;
        window.location.href = '/login.html';
    }

    // Check if user is family head
    isFamilyHead() {
        return this.user && this.user.is_family_head;
    }

    // Get user persona
    getPersona() {
        return this.user ? this.user.persona : null;
    }

    // Get user ID
    getUserId() {
        return this.user ? this.user.id : null;
    }

    // Get user full name
    getFullName() {
        return this.user ? `${this.user.first_name} ${this.user.last_name}`.trim() : 'User';
    }

    // Get user initials for avatar
    getInitials() {
        if (!this.user) return 'U';
        const first = this.user.first_name ? this.user.first_name[0] : '';
        const last = this.user.last_name ? this.user.last_name[0] : '';
        return (first + last).toUpperCase() || 'U';
    }

    // Refresh token if expired
    async refreshAccessToken() {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
            this.logout();
            return;
        }

        try {
            const response = await fetch('http://localhost:8000/api/auth/token/refresh/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh: refreshToken })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('access_token', data.access);
                return true;
            } else {
                this.logout();
                return false;
            }
        } catch (error) {
            this.logout();
            return false;
        }
    }
}

// Create global auth instance
const auth = new Auth();

// Check if user should be on this page
function requireAuth() {
    if (!auth.isLoggedIn()) {
        window.location.href = '/login.html';
    }
}

// On page load, check authentication
document.addEventListener('DOMContentLoaded', () => {
    // If on login/signup page and already logged in, redirect to dashboard
    if (auth.isLoggedIn()) {
        if (window.location.pathname === '/login.html' || window.location.pathname === '/signup.html') {
            window.location.href = '/dashboard.html';
        }
    } else {
        // If not on login/signup and not logged in, redirect
        if (window.location.pathname !== '/login.html' &&
            window.location.pathname !== '/signup.html' &&
            window.location.pathname !== '/') {
            window.location.href = '/login.html';
        }
    }
});

// Utilities
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function getPersonaIcon(persona) {
    const icons = {
        'kid': '🦖',
        'teen': '🎮',
        'adult': '💼',
        'senior': '👴',
        'pregnancy': '🤰'
    };
    return icons[persona] || '👤';
}

function getPersonaLabel(persona) {
    const labels = {
        'kid': 'Kid (10-12)',
        'teen': 'Teen (13-19)',
        'adult': 'Adult',
        'senior': 'Senior (60+)',
        'pregnancy': 'Pregnancy'
    };
    return labels[persona] || persona;
}

// Age-specific mental health questions
function getMentalHealthQuestions(persona) {
    const questions = {
        'kid': [
            { id: 'anxiety', question: 'Any worries today?', type: 'text' },
            { id: 'sleep', question: 'Did you sleep well?', type: 'select', options: ['Great', 'OK', 'Not so good'] },
            { id: 'friends', question: 'How are your friends?', type: 'select', options: ['Happy', 'OK', 'Sad'] }
        ],
        'teen': [
            { id: 'stress', question: 'What\'s your stress level? (1-10)', type: 'range' },
            { id: 'social', question: 'How\'s your social life?', type: 'select', options: ['Great', 'Good', 'OK', 'Struggling'] },
            { id: 'sleep', question: 'Sleep quality?', type: 'select', options: ['Excellent', 'Good', 'Fair', 'Poor'] }
        ],
        'adult': [
            { id: 'stress', question: 'Work/Life stress level? (1-10)', type: 'range' },
            { id: 'anxiety', question: 'Anxiety level? (1-10)', type: 'range' },
            { id: 'sleep', question: 'Sleep quality?', type: 'select', options: ['Excellent', 'Good', 'Fair', 'Poor'] }
        ],
        'senior': [
            { id: 'pain', question: 'Pain level? (1-10)', type: 'range' },
            { id: 'loneliness', question: 'Feeling lonely today?', type: 'select', options: ['No', 'A bit', 'Very'] },
            { id: 'memory', question: 'Memory feeling sharp?', type: 'select', options: ['Yes', 'Fair', 'Struggling'] }
        ],
        'pregnancy': [
            { id: 'energy', question: 'Energy level? (1-10)', type: 'range' },
            { id: 'symptoms', question: 'Any new symptoms?', type: 'text' },
            { id: 'support', question: 'Feeling supported?', type: 'select', options: ['Yes', 'Mostly', 'Not really'] }
        ]
    };
    return questions[persona] || [];
}

// Age-specific vital sign thresholds
function getVitalThresholds(persona, condition = null) {
    const thresholds = {
        'kid': {
            bloodPressure: { min: 90, max: 110 },
            heartRate: { min: 70, max: 100 },
            weight: { min: 30, max: 50 }
        },
        'teen': {
            bloodPressure: { min: 100, max: 120 },
            heartRate: { min: 60, max: 100 },
            weight: { min: 45, max: 85 }
        },
        'adult': {
            bloodPressure: { min: 110, max: 140 },
            heartRate: { min: 60, max: 100 },
            weight: { min: 50, max: 100 }
        },
        'senior': {
            bloodPressure: { min: 120, max: 160 },
            heartRate: { min: 50, max: 100 },
            weight: { min: 50, max: 100 }
        },
        'pregnancy': {
            bloodPressure: { min: 105, max: 140 },
            heartRate: { min: 70, max: 110 },
            weight: { min: 55, max: 90 }
        }
    };

    let threshold = thresholds[persona] || thresholds['adult'];

    // Adjust for medical conditions
    if (condition === 'hypertension') {
        threshold.bloodPressure = { min: 120, max: 180 };
    }

    return threshold;
}

// Chat buddy messages based on persona
function getChatMessage(persona, name = 'friend') {
    const messages = {
        'kid': [
            `Hiya ${name}! You've done great today — one more quest and you unlock a new sticker! 🌟`,
            `Great job on your water intake! Remember to brush your teeth before bed. 🦷`,
            `Your streak is growing! Keep it up, champ! 🔥`
        ],
        'teen': [
            `Hey ${name} — mood check-in: how are you feeling today? Your squad's step challenge is close. Don't ghost it 😉`,
            `Nice work on your workout today! Your consistency is paying off. 💪`,
            `Mental health check-in: take a moment to reflect on how you're doing. 🧠`
        ],
        'adult': [
            `Good morning, ${name}. Resting heart rate is trending well this week. Cholesterol panel due in 12 days — want it scheduled?`,
            `Your fitness routine is solid. Let's keep that momentum going. 💪`,
            `Time for your weekly health review. Check your progress below. 📊`
        ],
        'senior': [
            `Good morning, ${name}. It's time for your morning medicine. Would you like me to remind your daughter you took it?`,
            `Great job on your morning walk today! Your activity is right on track. 🚶`,
            `Remember to stay hydrated throughout the day. 💧`
        ],
        'pregnancy': [
            `Hello, mama-to-be ${name} 💗 You're on track! Kick counts look steady, and your next OB visit is Friday.`,
            `Remember: prenatal vitamins, hydration, and gentle movement. You've got this! 🤰`,
            `Your wellness journey is beautiful. Take care of yourself. 💕`
        ]
    };

    const personaMessages = messages[persona] || messages['adult'];
    return personaMessages[Math.floor(Math.random() * personaMessages.length)];
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 20px;
        background: ${type === 'error' ? '#FFE1D6' : type === 'success' ? '#DFF5EE' : '#E3F2FD'};
        color: ${type === 'error' ? '#C1502E' : type === 'success' ? '#1F8A6D' : '#1565C0'};
        border-radius: 12px;
        font-weight: 600;
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        z-index: 999;
        animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 4000);
}

// Add animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);
