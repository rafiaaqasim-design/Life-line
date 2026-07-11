// Dashboard logic
requireAuth();

let currentUser = null;
let todayGoals = [];
let mentalHealthQuestions = [];

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', async () => {
    try {
        currentUser = await api.getCurrentUser();
        localStorage.setItem('user', JSON.stringify(currentUser));

        // Update user avatar
        document.getElementById('userAvatar').textContent = auth.getInitials();

        // Load and render dashboard
        await loadDashboard();

        // Check if mental health check-in is needed
        await checkMentalHealthCheckin();

        // Load notifications
        await loadNotifications();

        // Setup periodic mental health reminders
        setupMentalHealthReminder();
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showNotification('Failed to load dashboard', 'error');
    }
});

// Load and render dashboard
async function loadDashboard() {
    const persona = currentUser.persona;
    const greeting = getGreeting(persona);
    const icon = getPersonaIcon(persona);

    // Load daily goals
    const goalsData = await api.getDailyGoals();
    todayGoals = goalsData.results || goalsData;

    // If no goals for today, create default ones
    if (todayGoals.length === 0) {
        todayGoals = await createDefaultGoals(persona);
    }

    // Load medical conditions
    const conditions = await api.getMedicalConditions();
    const medicalConditions = conditions.results || conditions;

    // Load health metrics for today
    const metricsData = await api.getHealthMetrics();
    const metrics = metricsData.results || metricsData;

    // Create dashboard HTML
    const dashboardHTML = `
        <div class="hero">
            <div class="avatar-ring">
                <div class="inner">${icon}</div>
            </div>
            <div>
                <h1>${greeting.title}</h1>
                <p>${greeting.subtitle}</p>
            </div>
            <div class="badge">${getBadge(persona)}</div>
        </div>

        <div class="grid">
            <div class="card">
                <h3>🎯 Today's Goals</h3>
                ${renderGoals(todayGoals)}
            </div>

            <div class="card">
                <h3>📊 Today's Vitals</h3>
                ${renderMetrics(metrics, medicalConditions)}
            </div>

            <div class="card">
                <h3>📁 My Health Files</h3>
                <div class="docs">
                    <div class="folder" onclick="alert('Medical records feature coming soon')">
                        <span class="icon">🩻</span>Scans & Reports
                    </div>
                    <div class="folder" onclick="alert('Prescription management coming soon')">
                        <span class="icon">💊</span>Prescriptions
                    </div>
                </div>
                <div class="privacy-note">🔒 Only shared with your doctor and family head if you choose.</div>
                <div class="connect-row">
                    <button class="doc-btn" onclick="showDoctorContacts()">📋 My Doctors</button>
                    <button class="doc-btn" onclick="showEmergencyContacts()">🚨 Emergency</button>
                </div>
            </div>

            ${renderMedicalConditionsCard(medicalConditions)}
        </div>
    `;

    document.getElementById('mainContent').innerHTML = dashboardHTML;

    // Update chat bubble
    const chatMessage = getChatMessage(persona, currentUser.first_name);
    document.getElementById('chatMessage').textContent = chatMessage;

    // Add event listeners for goals
    document.querySelectorAll('.check').forEach(checkEl => {
        checkEl.addEventListener('click', async (e) => {
            const goalId = e.target.dataset.goalId;
            if (goalId) {
                await markGoalComplete(goalId);
            }
        });
    });
}

// Get greeting based on persona and time of day
function getGreeting(persona) {
    const hour = new Date().getHours();
    const greetingPrefix = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    const greetings = {
        'kid': {
            title: `Welcome back, ${currentUser.first_name}!`,
            subtitle: "Let's finish today's quests and keep your streak alive."
        },
        'teen': {
            title: `What's up, ${currentUser.first_name}`,
            subtitle: "Streaks, squad challenges, and a private space to check in with yourself."
        },
        'adult': {
            title: `${greetingPrefix}, ${currentUser.first_name}`,
            subtitle: "A clear, no-nonsense read on your metrics — and what actually needs attention."
        },
        'senior': {
            title: `${greetingPrefix}, ${currentUser.first_name}`,
            subtitle: "Simple, gentle reminders — nothing to figure out."
        },
        'pregnancy': {
            title: `Hi ${currentUser.first_name} — Week ${getPregnancyWeek()} of your journey`,
            subtitle: "Trimester timeline, kick counter, and appointments — all in one gentle place."
        }
    };

    return greetings[persona] || greetings['adult'];
}

function getPregnancyWeek() {
    // Simplified - would need actual LMP date
    return Math.floor(Math.random() * 40) + 8;
}

// Get badge message based on persona
function getBadge(persona) {
    const badges = {
        'kid': '🔥 5-day streak',
        'teen': '🏆 Rank #3 in squad',
        'adult': '✔ On track this week',
        'senior': 'Family notified: all good today',
        'pregnancy': '👑 OB-linked care'
    };
    return badges[persona] || '✨ Keep going!';
}

// Render goals
function renderGoals(goals) {
    if (!goals.length) {
        return '<p style="color: var(--text-soft); font-size: 14px;">No goals for today. Create one to get started!</p>';
    }

    return goals.map((goal, index) => `
        <div class="goal-row">
            <div class="check ${goal.completed ? 'done' : ''}" data-goal-id="${goal.id}">
                ${goal.completed ? '✓' : ''}
            </div>
            ${goal.goal_text}
        </div>
    `).join('');
}

// Render health metrics
function renderMetrics(metrics, conditions) {
    const metricsToShow = [
        { label: 'Steps', icon: '🚶' },
        { label: 'Heart Rate', icon: '❤️' },
        { label: 'Sleep', icon: '😴' }
    ];

    return metricsToShow.map(m => {
        const metric = metrics.find(me => me.metric_type.includes(m.label.toLowerCase()));
        const value = metric ? metric.value : '—';
        const pct = Math.random() * 100; // Would be calculated from actual data

        return `
            <div class="stat-ring">
                <div class="ring" style="background:${getRingColor(pct)}">${Math.round(pct)}%</div>
                <div>
                    <div class="stat-val">${value}</div>
                    <div class="stat-label">${m.label}</div>
                </div>
            </div>
        `;
    }).join('');
}

// Render medical conditions card if user has any
function renderMedicalConditionsCard(conditions) {
    if (!conditions.length) return '';

    return `
        <div class="card">
            <h3>⚕️ Medical Conditions</h3>
            <p style="font-size: 13px; color: var(--text-soft); margin-bottom: 12px;">
                These conditions are tracked to provide personalized health insights.
                <strong>Doctor's consultation is recommended for proper diagnosis.</strong>
            </p>
            ${conditions.map(c => `
                <div class="goal-row">
                    <span>${getConditionEmoji(c.condition)} ${getConditionName(c.condition)}</span>
                    ${c.is_verified_by_doctor ? '<span style="font-size:11px; background:#DFF5EE; color:#1F8A6D; padding:2px 8px; border-radius:4px;">✓ Verified</span>' : ''}
                </div>
            `).join('')}
        </div>
    `;
}

function getRingColor(pct) {
    if (pct >= 80) return 'var(--secondary)';
    if (pct >= 50) return 'var(--primary)';
    return 'var(--accent)';
}

function getConditionEmoji(condition) {
    const emojis = {
        'hypertension': '🩸',
        'diabetes_type1': '💉',
        'diabetes_type2': '🍬',
        'asthma': '💨',
        'anxiety': '😰',
        'depression': '🌧️',
        'arthritis': '🦴',
        'heart_condition': '❤️‍🩹'
    };
    return emojis[condition] || '⚕️';
}

function getConditionName(condition) {
    const names = {
        'hypertension': 'Hypertension',
        'diabetes_type1': 'Type 1 Diabetes',
        'diabetes_type2': 'Type 2 Diabetes',
        'asthma': 'Asthma',
        'anxiety': 'Anxiety Disorder',
        'depression': 'Depression',
        'arthritis': 'Arthritis',
        'heart_condition': 'Heart Condition'
    };
    return names[condition] || condition;
}

// Create default goals for persona
async function createDefaultGoals(persona) {
    const defaultGoals = {
        'kid': [
            { goal_text: 'Drink 5 cups of water 💧', goal_type: 'water', target_value: 5 },
            { goal_text: '30 min of active play 🏃', goal_type: 'exercise', target_value: 30 },
            { goal_text: 'Brush teeth + wash hands 🦷', goal_type: 'hygiene', target_value: 1 }
        ],
        'teen': [
            { goal_text: '10k steps for squad challenge', goal_type: 'steps', target_value: 10000 },
            { goal_text: 'Mental health check-in', goal_type: 'mental_health', target_value: 1 },
            { goal_text: '45 min workout / sport', goal_type: 'exercise', target_value: 45 }
        ],
        'adult': [
            { goal_text: '8,000 steps', goal_type: 'steps', target_value: 8000 },
            { goal_text: '30 min cardio or strength', goal_type: 'exercise', target_value: 30 },
            { goal_text: 'Blood pressure log (AM)', goal_type: 'health_metric', target_value: 1 }
        ],
        'senior': [
            { goal_text: 'Morning medication ✔', goal_type: 'medication', target_value: 1 },
            { goal_text: '15 minute walk', goal_type: 'exercise', target_value: 15 },
            { goal_text: 'Blood pressure check', goal_type: 'health_metric', target_value: 1 }
        ],
        'pregnancy': [
            { goal_text: 'Log today\'s kick count', goal_type: 'prenatal', target_value: 1 },
            { goal_text: 'Prenatal vitamin ✔', goal_type: 'medication', target_value: 1 },
            { goal_text: '20 min gentle walk / yoga', goal_type: 'exercise', target_value: 20 }
        ]
    };

    const goals = defaultGoals[persona] || [];
    return goals;
}

// Mark goal as complete
async function markGoalComplete(goalId) {
    try {
        await api.markGoalComplete(goalId);
        showNotification('Goal completed! Great job! 🎉', 'success');
        await loadDashboard();
    } catch (error) {
        showNotification('Error marking goal complete', 'error');
    }
}

// Check if mental health check-in is needed
async function checkMentalHealthCheckin() {
    try {
        const response = await api.getTodayMentalHealthCheckin();
        if (response.message) {
            // No check-in for today, show modal
            setTimeout(() => {
                showMentalHealthModal();
            }, 2000);
        }
    } catch (error) {
        console.log('Mental health check-in not found for today');
    }
}

// Show mental health check-in modal
function showMentalHealthModal() {
    const persona = currentUser.persona;
    mentalHealthQuestions = getMentalHealthQuestions(persona);

    let questionsHTML = '';
    mentalHealthQuestions.forEach(q => {
        if (q.type === 'text') {
            questionsHTML += `
                <div style="margin-bottom: 16px;">
                    <label>${q.question}</label>
                    <input type="text" id="q_${q.id}" placeholder="Your answer...">
                </div>
            `;
        } else if (q.type === 'select') {
            questionsHTML += `
                <div style="margin-bottom: 16px;">
                    <label>${q.question}</label>
                    <select id="q_${q.id}">
                        <option>Select...</option>
                        ${q.options.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
                    </select>
                </div>
            `;
        } else if (q.type === 'range') {
            questionsHTML += `
                <div style="margin-bottom: 16px;">
                    <label>${q.question}</label>
                    <input type="range" min="1" max="10" value="5" id="q_${q.id}" style="width:100%;">
                    <div style="text-align:center; font-size:12px; color:var(--text-soft);" id="range_${q.id}">5</div>
                </div>
                <script>
                    document.getElementById('q_${q.id}').addEventListener('input', (e) => {
                        document.getElementById('range_${q.id}').textContent = e.target.value;
                    });
                </script>
            `;
        }
    });

    document.getElementById('mentalHealthQuestions').innerHTML = questionsHTML;
    document.getElementById('mentalHealthModal').classList.add('active');
}

// Submit mental health check-in
async function submitMentalHealth(event) {
    event.preventDefault();

    const mood = parseInt(document.getElementById('moodSlider').value);
    const notes = document.getElementById('mentalHealthNotes').value;

    // Collect responses
    const responses = {};
    mentalHealthQuestions.forEach(q => {
        const element = document.getElementById(`q_${q.id}`);
        if (element) {
            responses[q.id] = element.value;
        }
    });

    try {
        await api.addMentalHealthCheckin({
            mood,
            responses,
            notes
        });

        showNotification('Mental health check-in saved! 🧠', 'success');
        closeMentalHealthModal();
        await loadDashboard();
    } catch (error) {
        showNotification('Error saving check-in', 'error');
    }
}

// Close mental health modal
function closeMentalHealthModal() {
    document.getElementById('mentalHealthModal').classList.remove('active');
}

// Update mood display
function updateMoodDisplay() {
    const mood = document.getElementById('moodSlider').value;
    document.getElementById('moodDisplay').textContent = mood;
}

// Load notifications
async function loadNotifications() {
    try {
        const notifData = await api.getNotifications();
        const notifications = notifData.results || notifData;
        const unreadCount = notifications.filter(n => !n.read).length;

        if (unreadCount > 0) {
            document.getElementById('notificationBell').textContent = `🔔 (${unreadCount})`;
        }
    } catch (error) {
        console.log('Error loading notifications');
    }
}

// Setup periodic mental health reminders
function setupMentalHealthReminder() {
    // Check every hour
    setInterval(async () => {
        await checkMentalHealthCheckin();
    }, 60 * 60 * 1000);
}

// Menu functions
function toggleMenu() {
    document.getElementById('menuDropdown').classList.toggle('active');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        auth.logout();
    }
}

function goToProfile() {
    alert('Profile settings coming soon!');
    toggleMenu();
}

function goToMentalHealth() {
    showMentalHealthModal();
    toggleMenu();
}

function goToFamily() {
    if (auth.isFamilyHead()) {
        window.location.href = 'family-dashboard.html';
    } else {
        alert('Only Family Head can access family dashboard');
    }
    toggleMenu();
}

function goToSettings() {
    alert('Settings coming soon!');
    toggleMenu();
}

// Show doctor contacts
async function showDoctorContacts() {
    try {
        const doctorsData = await api.getDoctors();
        const doctors = doctorsData.results || doctorsData;

        if (doctors.length === 0) {
            alert('No doctors added yet. Add one from settings.');
            return;
        }

        let list = 'Your Doctors:\n\n';
        doctors.forEach(d => {
            list += `Dr. ${d.name} (${d.specialization})\n📞 ${d.phone_number}\n📧 ${d.email}\n\n`;
        });

        alert(list);
    } catch (error) {
        alert('Error loading doctors');
    }
}

// Show emergency contacts
async function showEmergencyContacts() {
    try {
        const contactsData = await api.getEmergencyContacts();
        const contacts = contactsData.results || contactsData;

        if (contacts.length === 0) {
            alert('No emergency contacts added yet. Add one from settings.');
            return;
        }

        let list = 'Emergency Contacts:\n\n';
        contacts.forEach(c => {
            list += `${c.name} (${c.relationship})\n📞 ${c.phone_number}\n📧 ${c.email}\n\n`;
        });

        alert(list);
    } catch (error) {
        alert('Error loading emergency contacts');
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-menu')) {
        document.getElementById('menuDropdown').classList.remove('active');
    }
});
