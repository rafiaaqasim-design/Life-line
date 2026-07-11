// API Configuration
const API_BASE_URL = 'http://localhost:8000/api';

class API {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.token = localStorage.getItem('access_token');
    }

    // Get authorization header
    getHeaders() {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`
        };
    }

    // Generic fetch wrapper
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const response = await fetch(url, {
            ...options,
            headers: this.getHeaders()
        });

        if (response.status === 401) {
            // Token expired, redirect to login
            localStorage.clear();
            window.location.href = '/login.html';
            return;
        }

        return response;
    }

    // AUTH ENDPOINTS
    async login(email, password) {
        const response = await fetch(`${this.baseURL}/auth/login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        return response.json();
    }

    async register(data) {
        const response = await fetch(`${this.baseURL}/auth/register/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async googleOAuth(token) {
        const response = await fetch(`${this.baseURL}/auth/google/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token })
        });
        return response.json();
    }

    // USER ENDPOINTS
    async getCurrentUser() {
        const response = await this.request('/users/me/');
        return response.json();
    }

    async getUserProfile(userId) {
        const response = await this.request(`/users/${userId}/`);
        return response.json();
    }

    async updateUserProfile(data) {
        const response = await this.request('/users/me/', {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async getFamilyMembers() {
        const response = await this.request('/users/family_members/');
        return response.json();
    }

    // HEALTH METRICS ENDPOINTS
    async addHealthMetric(data) {
        const response = await this.request('/health/metrics/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async getHealthMetrics(filters = {}) {
        let endpoint = '/health/metrics/';
        const params = new URLSearchParams(filters);
        if (Object.keys(filters).length > 0) {
            endpoint += `?${params}`;
        }
        const response = await this.request(endpoint);
        return response.json();
    }

    async getHealthMetricsByUser(userId) {
        const response = await this.request(`/health/metrics/?user=${userId}`);
        return response.json();
    }

    // MEDICAL CONDITIONS ENDPOINTS
    async addMedicalCondition(data) {
        const response = await this.request('/health/conditions/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async getMedicalConditions() {
        const response = await this.request('/health/conditions/');
        return response.json();
    }

    async deleteMedicalCondition(conditionId) {
        const response = await this.request(`/health/conditions/${conditionId}/`, {
            method: 'DELETE'
        });
        return response;
    }

    // DAILY GOALS ENDPOINTS
    async addDailyGoal(data) {
        const response = await this.request('/health/goals/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async getDailyGoals() {
        const response = await this.request('/health/goals/');
        return response.json();
    }

    async markGoalComplete(goalId) {
        const response = await this.request('/health/goals/mark_complete/', {
            method: 'POST',
            body: JSON.stringify({ goal_id: goalId })
        });
        return response.json();
    }

    // MENTAL HEALTH CHECK-IN ENDPOINTS
    async addMentalHealthCheckin(data) {
        const response = await this.request('/health/mental-checkins/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async getMentalHealthCheckins() {
        const response = await this.request('/health/mental-checkins/');
        return response.json();
    }

    async getTodayMentalHealthCheckin() {
        const response = await this.request('/health/mental-checkins/today_checkin/');
        return response.json();
    }

    // EMERGENCY CONTACTS ENDPOINTS
    async addEmergencyContact(data) {
        const response = await this.request('/health/emergency-contacts/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async getEmergencyContacts() {
        const response = await this.request('/health/emergency-contacts/');
        return response.json();
    }

    async updateEmergencyContact(contactId, data) {
        const response = await this.request(`/health/emergency-contacts/${contactId}/`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async deleteEmergencyContact(contactId) {
        const response = await this.request(`/health/emergency-contacts/${contactId}/`, {
            method: 'DELETE'
        });
        return response;
    }

    // DOCTOR ENDPOINTS
    async addDoctor(data) {
        const response = await this.request('/health/doctors/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async getDoctors() {
        const response = await this.request('/health/doctors/');
        return response.json();
    }

    async updateDoctor(doctorId, data) {
        const response = await this.request(`/health/doctors/${doctorId}/`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async deleteDoctor(doctorId) {
        const response = await this.request(`/health/doctors/${doctorId}/`, {
            method: 'DELETE'
        });
        return response;
    }

    // NOTIFICATIONS ENDPOINTS
    async getNotifications() {
        const response = await this.request('/health/notifications/');
        return response.json();
    }

    async markNotificationRead(notificationId) {
        const response = await this.request('/health/notifications/mark_read/', {
            method: 'POST',
            body: JSON.stringify({ notification_id: notificationId })
        });
        return response.json();
    }

    async markAllNotificationsRead() {
        const response = await this.request('/health/notifications/mark_all_read/', {
            method: 'POST'
        });
        return response.json();
    }

    // REPORTS ENDPOINTS
    async generateReport(data) {
        const response = await this.request('/health/reports/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return response.json();
    }

    async getReports() {
        const response = await this.request('/health/reports/');
        return response.json();
    }

    async downloadReport(reportId) {
        const response = await this.request(`/health/reports/${reportId}/download/`);
        return response.blob();
    }
}

// Create global API instance
const api = new API();
