// Family Dashboard Logic
requireAuth();

// Check if user is family head
if (!auth.isFamilyHead()) {
    alert('Only Family Head can access this page');
    window.location.href = 'dashboard.html';
}

let familyMembers = [];
let familyMentalHealthAlerts = [];

// Initialize family dashboard
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await loadFamilyDashboard();
    } catch (error) {
        console.error('Error loading family dashboard:', error);
        showNotification('Failed to load family data', 'error');
    }
});

// Load and render family dashboard
async function loadFamilyDashboard() {
    try {
        // Get family members
        const membersData = await api.getFamilyMembers();
        familyMembers = membersData.results || membersData;

        // Get alerts for each member (simplified for now)
        await loadFamilyAlerts();

        // Create dashboard
        const dashboardHTML = `
            <div class="hero">
                <div class="avatar-ring">
                    <div style="font-size:34px;">🏠</div>
                </div>
                <div>
                    <h1>Family Overview</h1>
                    <p>You're set as Family Head. You see goal completion and alerts for each member — not their private medical files, unless they choose to share.</p>
                </div>
                <div class="badge">${getActiveAlertCount()} items need attention</div>
            </div>

            <div class="grid">
                <div class="card">
                    <h3>👨‍👩‍👧‍👦 Household — Today</h3>
                    ${renderFamilyMembers()}
                </div>
            </div>

            <div class="grid">
                <div class="card">
                    <h3>🔔 What's Due</h3>
                    ${renderAlerts()}
                </div>

                <div class="card">
                    <h3>🔒 Privacy, by Design</h3>
                    <div class="privacy-box">
                        As Family Head, you can see whether goals were met and whether check-ups are due. Scans and prescriptions stay in each person's private folder unless they explicitly share it with you or with their doctor.
                    </div>
                    <button class="doc-btn" onclick="alert('Family member invitation coming soon!')">Invite a family member</button>
                </div>

                <div class="card">
                    <h3>🧠 Mental Health Overview</h3>
                    ${renderMentalHealthOverview()}
                </div>
            </div>
        `;

        document.getElementById('mainContent').innerHTML = dashboardHTML;

        // Add click handlers
        document.querySelectorAll('.member-card').forEach(card => {
            card.addEventListener('click', () => {
                const memberId = card.dataset.memberId;
                viewMemberDetails(memberId);
            });
        });

    } catch (error) {
        console.error('Error:', error);
        showNotification('Failed to load family dashboard', 'error');
    }
}

// Render family members
function renderFamilyMembers() {
    if (familyMembers.length === 0) {
        return '<p style="color: var(--text-soft);">No family members yet.</p>';
    }

    return familyMembers.map(member => {
        const status = getRandomStatus(); // In production, calculate from actual goals
        const color = getPersonaColor(member.persona);
        const icon = getPersonaIcon(member.persona);
        const personaLabel = getPersonaLabel(member.persona);

        return `
            <div class="member-card" data-member-id="${member.id}">
                <div class="member-chip" style="background:${color}22; color:${color}">${icon}</div>
                <div class="member-info">
                    <div class="member-name">${member.first_name} ${member.last_name}</div>
                    <div class="member-sub">${personaLabel} • ${getRandomNote()}</div>
                </div>
                <div class="member-progress">
                    <div class="fill" style="width:${status.progress}%; background:${color}"></div>
                </div>
                <span class="alert-pill ${status.status === 'due' ? 'alert-due' : 'alert-ok'}">
                    ${status.status === 'due' ? 'Action due' : 'On track'}
                </span>
            </div>
        `;
    }).join('');
}

// Render alerts
function renderAlerts() {
    const alerts = [
        { member: 'Champ (Kid)', action: 'finish evening activity quest', status: 'pending' },
        { member: 'Robert (Dad)', action: 'evening walk not yet logged', status: 'pending' },
        { member: 'Sara', action: 'annual bloodwork booked for next week', status: 'completed' }
    ];

    return alerts.map(alert => `
        <div class="goal-row">
            <div class="check ${alert.status === 'completed' ? 'done' : ''}">
                ${alert.status === 'completed' ? '✓' : ''}
            </div>
            <div>
                <strong>${alert.member}</strong> — ${alert.action}
            </div>
        </div>
    `).join('');
}

// Render mental health overview
function renderMentalHealthOverview() {
    const overview = `
        <div class="goal-row">
            <span>Members with mental health check-ins today: ${Math.random() * familyMembers.length | 0}/${familyMembers.length}</span>
        </div>
        <div class="goal-row">
            <span>Critical alerts: ${familyMentalHealthAlerts.filter(a => a.level === 'critical').length}</span>
        </div>
        <div class="goal-row">
            <span>Warnings: ${familyMentalHealthAlerts.filter(a => a.level === 'warning').length}</span>
        </div>
        <button class="doc-btn" onclick="viewMentalHealthDetails()">View Mental Health Details</button>
    `;
    return overview;
}

// Load family alerts
async function loadFamilyAlerts() {
    try {
        // In production, fetch actual alerts
        familyMentalHealthAlerts = [];
    } catch (error) {
        console.error('Error loading alerts:', error);
    }
}

// Get alert count
function getActiveAlertCount() {
    return familyMembers.length > 0 ? Math.ceil(familyMembers.length * 0.2) : 0;
}

// Get persona color
function getPersonaColor(persona) {
    const colors = {
        'kid': '#2E9BFF',
        'teen': '#39FF88',
        'adult': '#2E5B7A',
        'senior': '#2F6F62',
        'pregnancy': '#C97FB0'
    };
    return colors[persona] || '#666';
}

// Get random status for demo
function getRandomStatus() {
    const statuses = ['ok', 'due'];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const progress = status === 'ok' ? 70 + Math.random() * 30 : 30 + Math.random() * 40;

    return {
        status,
        progress: Math.round(progress)
    };
}

// Get random note for demo
function getRandomNote() {
    const notes = [
        'On track this week',
        'Mood check-in logged',
        '1 quest left today',
        'Evening walk pending',
        'All meds taken',
        'Bloodwork booked'
    ];
    return notes[Math.floor(Math.random() * notes.length)];
}

// View member details
function viewMemberDetails(memberId) {
    const member = familyMembers.find(m => m.id === memberId);
    if (member) {
        const message = `
${getPersonaIcon(member.persona)} ${member.first_name} ${member.last_name}
${getPersonaLabel(member.persona)}

Goals today: 3/4 completed
Next check-up: Friday, 2:00 PM
Last mental health check-in: Today ✓

Click OK to view full profile (coming soon)
        `;
        alert(message);
    }
}

// View mental health details
function viewMentalHealthDetails() {
    const details = `
FAMILY MENTAL HEALTH OVERVIEW

Mood Scores Today:
${familyMembers.map(m => `  ${getPersonaIcon(m.persona)} ${m.first_name}: ${Math.floor(Math.random() * 10) + 1}/10`).join('\n')}

Critical Alerts: None
Warnings: None

Last Updated: Just now
    `;
    alert(details);
}

// Emergency contact notification
function notifyEmergencyContact(memberId, situation) {
    console.log(`Notifying emergency contacts for member ${memberId}: ${situation}`);
    // In production, this would send actual notifications
}

// Doctor notification
function notifyDoctor(memberId, situation) {
    console.log(`Notifying doctor for member ${memberId}: ${situation}`);
    // In production, this would send actual notifications
}

// Alert escalation logic
function checkAndEscalate(memberId, metricValue, threshold) {
    if (metricValue > threshold.max) {
        // Send alert to family head first
        showNotification(`⚠️ Alert: ${familyMembers.find(m => m.id === memberId)?.first_name}'s vitals are abnormal`, 'error');

        // If very critical, escalate to emergency contact and doctor
        if (metricValue > threshold.critical) {
            notifyEmergencyContact(memberId, 'Critical health alert');
            notifyDoctor(memberId, 'Critical health alert');
        }
    }
}
