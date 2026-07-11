# 📁 Complete Project Structure & File Guide

## 🗂️ Exact Directory Layout

```
Lifeline/                                  # Project root
│
├── backend/                               # Django backend
│   ├── config/                           # Django configuration
│   │   ├── __init__.py
│   │   ├── settings.py                   # ✅ PROVIDED - Database, apps, email config
│   │   ├── urls.py                       # ✅ PROVIDED - All API routes
│   │   ├── asgi.py
│   │   └── wsgi.py
│   │
│   ├── apps/                             # Django apps
│   │   ├── users/                        # User management
│   │   │   ├── __init__.py
│   │   │   ├── models.py                 # ✅ PROVIDED - CustomUser, auth models
│   │   │   ├── views.py                  # ✅ PROVIDED - Auth endpoints
│   │   │   ├── serializers.py            # ✅ PROVIDED - User data validation
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── tests.py
│   │   │   └── urls.py
│   │   │
│   │   ├── health/                       # Health tracking
│   │   │   ├── __init__.py
│   │   │   ├── models.py                 # ✅ PROVIDED - Health metrics, goals, alerts
│   │   │   ├── views.py                  # ✅ PROVIDED - Health API endpoints
│   │   │   ├── serializers.py            # ✅ PROVIDED - Health data validation
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── tests.py
│   │   │   └── urls.py
│   │   │
│   │   └── family/                       # Family management (optional)
│   │       ├── __init__.py
│   │       ├── models.py
│   │       ├── views.py
│   │       ├── admin.py
│   │       └── apps.py
│   │
│   ├── manage.py                         # Django management
│   ├── requirements.txt                  # ✅ PROVIDED - All dependencies
│   └── db.sqlite3                        # (Auto-created, SQLite)
│
├── frontend/                              # Frontend (HTML/CSS/JS)
│   ├── login.html                        # ✅ PROVIDED - Login & signup
│   ├── signup.html                       # ✅ PROVIDED - Registration
│   ├── dashboard.html                    # ✅ PROVIDED - Main dashboard (5 themes)
│   ├── family-dashboard.html             # ✅ PROVIDED - Family head view
│   │
│   ├── js/                               # JavaScript modules
│   │   ├── auth.js                       # ✅ PROVIDED - Authentication logic
│   │   ├── api.js                        # ✅ PROVIDED - API wrapper (30+ endpoints)
│   │   ├── dashboard.js                  # ✅ PROVIDED - Dashboard interactions
│   │   └── family.js                     # ✅ PROVIDED - Family dashboard logic
│   │
│   └── css/                              # Styling (embedded in HTML)
│       └── (styles are in HTML <style> tags)
│
├── docs/                                  # Documentation
│   ├── LIFELINE_README.md                # ✅ PROVIDED - Full documentation
│   ├── GITHUB_SETUP.md                   # ✅ PROVIDED - Deployment guide
│   ├── IMPLEMENTATION_SUMMARY.md         # ✅ PROVIDED - Technical overview
│   ├── QUICK_START.md                    # ✅ PROVIDED - Quick setup
│   ├── LOCAL_SETUP_COMPLETE.md           # ✅ PROVIDED - Local testing guide
│   └── PROJECT_STRUCTURE.md              # ✅ THIS FILE
│
├── .env                                   # ✅ CREATE - Environment variables
├── .env.example                          # ✅ PROVIDED - Template
├── .gitignore                            # ✅ PROVIDED - Git ignore rules
└── README.md                             # ✅ CREATE - Project overview
```

---

## 📋 File Checklist - What You Need

### ✅ Backend Files (Copy these)
- [ ] `settings.py` - Django configuration
- [ ] `urls.py` - API routes
- [ ] `models.py` - Database models (ALL models in one file)
- [ ] `views.py` - API endpoints
- [ ] `serializers.py` - Data validation
- [ ] `backend_requirements.txt` - Python dependencies

### ✅ Frontend Files (Copy these)
- [ ] `login.html` - Login page
- [ ] `signup.html` - Signup page
- [ ] `dashboard.html` - Main dashboard
- [ ] `family-dashboard.html` - Family view
- [ ] `js/auth.js` - Auth utilities
- [ ] `js/api.js` - API wrapper
- [ ] `js/dashboard.js` - Dashboard logic
- [ ] `js/family.js` - Family logic

### ✅ Configuration Files (Copy these)
- [ ] `.env.example` - Environment template
- [ ] `.gitignore` - Git ignore

### ✅ Documentation (Copy these)
- [ ] `LIFELINE_README.md`
- [ ] `GITHUB_SETUP.md`
- [ ] `IMPLEMENTATION_SUMMARY.md`
- [ ] `QUICK_START.md`
- [ ] `LOCAL_SETUP_COMPLETE.md`
- [ ] `DELIVERY_SUMMARY.txt`

### ✅ Create These
- [ ] `.env` - From .env.example
- [ ] `README.md` - Project overview

---

## 🔄 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      USER BROWSER                           │
└────────────────────────┬──────────────────────────────────┘
                         │
                    HTTP/HTTPS
                         │
            ┌────────────┴────────────┐
            │                         │
      ┌─────▼─────┐            ┌─────▼─────┐
      │ Frontend  │            │  Backend  │
      │  (Static) │            │  (Django) │
      └─────┬─────┘            └─────┬─────┘
            │                        │
      ┌─────▼──────────┐      ┌──────▼──────────┐
      │  HTML/CSS/JS   │      │  REST API       │
      │  • login.html  │      │  • /api/users/  │
      │  • dashboard   │      │  • /api/health/ │
      │  • family-dash │      │  • /api/auth/   │
      └─────┬──────────┘      └──────┬──────────┘
            │                        │
      ┌─────▼──────────┐      ┌──────▼──────────┐
      │  API Calls     │      │  Models         │
      │  • auth.js     │      │  • CustomUser   │
      │  • api.js      │      │  • HealthMetric │
      │  • dashboard.js│      │  • MentalHealth │
      └─────┬──────────┘      │  • AlertLog     │
            │                 └──────┬──────────┘
            │                        │
            └────────────┬───────────┘
                         │
                    ┌────▼────────┐
                    │ PostgreSQL  │
                    │ Database    │
                    └─────────────┘
```

---

## 📊 Data Flow Examples

### Example 1: User Signup Flow
```
1. User fills signup form → login.html
2. Form submitted → js/auth.js validates
3. API call → api.js POST /api/auth/register/
4. Backend → views.py UserRegistrationView
5. Saves → models.py CustomUser
6. Database → PostgreSQL
7. Returns tokens → Frontend stores
8. Redirect → dashboard.html
```

### Example 2: Mental Health Check-in Flow
```
1. Dashboard loads → dashboard.js
2. Checks if check-in done today → api.js
3. Backend queries → HealthMetric model
4. If no check-in → Show modal (dashboard.js)
5. User inputs mood → Submit form
6. Validates → serializers.py MentalHealthCheckinSerializer
7. Saves → models.py MentalHealthCheckin
8. Analyzes mood → views.py _analyze_mental_health()
9. If critical → Creates alert → AlertLog
10. Sends email → settings.py EMAIL config
11. Frontend shows success → Refresh dashboard
```

### Example 3: Family Head View Flow
```
1. Family Head logs in → login.html
2. Navigates to family → family-dashboard.html
3. JavaScript checks: is_family_head? → auth.js
4. If yes, loads → js/family.js
5. Fetches family members → api.js getFamilyMembers()
6. Backend returns → views.py UserViewSet.family_members()
7. Filters users → Only this user's family
8. Returns aggregate data → No private medical details
9. Frontend displays → family-dashboard renders
10. Shows: Goals complete %, Alerts, Status
```

---

## 🔑 Key API Endpoints

### Authentication
```
POST   /api/auth/register/        # Create account
POST   /api/auth/login/           # Email/password login
POST   /api/auth/google/          # Google OAuth
POST   /api/token/refresh/        # Refresh JWT token
```

### Users
```
GET    /api/users/me/             # Current user profile
GET    /api/users/family_members/ # Family members (Head only)
PATCH  /api/users/me/             # Update profile
```

### Health
```
GET/POST   /api/health/metrics/           # Vitals tracking
GET/POST   /api/health/goals/             # Daily goals
GET/POST   /api/health/conditions/        # Medical conditions
GET/POST   /api/health/mental-checkins/   # Mental health
POST       /api/health/mental-checkins/today_checkin/ # Today's check-in
```

### Contacts
```
GET/POST   /api/health/doctors/           # Doctor management
GET/POST   /api/health/emergency-contacts/ # Emergency contacts
```

### Notifications
```
GET        /api/health/notifications/     # Get notifications
POST       /api/health/notifications/mark_read/     # Mark read
POST       /api/health/notifications/mark_all_read/ # Mark all read
```

---

## 💾 Database Schema Overview

### Core Tables
```
CustomUser
├── id (Primary Key)
├── username
├── email (Unique)
├── password_hash
├── persona (kid|teen|adult|senior|pregnancy)
├── family_head_id (Foreign Key to self)
├── is_family_head
└── oauth_provider

HealthMetric
├── id
├── user_id (Foreign Key)
├── metric_type (steps|heart_rate|bp|weight|sleep|...)
├── value (Encrypted)
├── recorded_at
└── created_at

MentalHealthCheckin
├── id
├── user_id
├── mood (1-10)
├── responses (JSON)
├── date
├── requires_attention
└── alert_sent

AlertLog
├── id
├── user_id
├── alert_type
├── message
├── recipient_email
├── sent
└── sent_at

MedicalCondition
├── id
├── user_id
├── condition (hypertension|diabetes|...)
├── diagnosed_date
└── is_verified_by_doctor
```

---

## 🚀 How Everything Connects

### Frontend → Backend Flow
```
1. User interacts with UI (login.html)
   ↓
2. JavaScript event handler triggered (dashboard.js)
   ↓
3. API call made (api.js)
   ↓
4. Backend receives request (urls.py routes)
   ↓
5. View handler processes (views.py)
   ↓
6. Data validated (serializers.py)
   ↓
7. Saved to database (models.py)
   ↓
8. Response returned to frontend
   ↓
9. UI updates (JavaScript)
```

### Persona Personalization Flow
```
1. User logs in with persona = "kid"
   ↓
2. Stored in CustomUser model
   ↓
3. Dashboard loads → dashboard.js
   ↓
4. Gets persona from localStorage/JWT
   ↓
5. Applies theme from auth.js
   ↓
6. Loads persona-specific questions (auth.js getMentalHealthQuestions)
   ↓
7. Loads persona-specific goals
   ↓
8. Applies persona-specific alert thresholds
   ↓
9. Result: Completely different UI for each persona
```

---

## 📁 File Dependencies

```
login.html
├── Depends on: auth.js, api.js
└── Navigates to: dashboard.html

dashboard.html
├── Depends on: auth.js, api.js, dashboard.js
├── Uses: auth.js (persona detection)
├── Uses: api.js (30+ endpoints)
└── Uses: dashboard.js (all logic)

family-dashboard.html
├── Depends on: auth.js, api.js, family.js
└── Requires: is_family_head = true

auth.js (Core utilities)
├── Provides: Token management, persona helpers, utilities
└── Used by: All other JS files

api.js (API wrapper)
├── Wraps all backend endpoints
└── Used by: dashboard.js, family.js

dashboard.js (Main logic)
├── Manages: Goals, vitals, mental health
├── Uses: api.js (fetch data)
├── Uses: auth.js (user info)
└── Generates: HTML for dashboard

family.js (Family logic)
├── Manages: Family member view
├── Uses: api.js (fetch family)
└── Uses: auth.js (family head check)
```

---

## 🔐 Security & Data Flow

```
Frontend                          Backend
---------                        -------

User enters password
          ↓
Sent to API (HTTPS)
          ├→ POST /api/auth/register/
          │
          └→ Backend validates (views.py)
                        ↓
                  Hash password (Argon2)
                        ↓
                  Save to DB
                        ↓
                  Generate JWT token
                        ↓
           Return token to frontend
          ←─

Store token in localStorage
          ↓
Every API call includes:
  Authorization: Bearer {token}
          ↓
          ├→ API request with token
          │
          └→ Backend verifies token
                        ↓
                  If valid: Process request
                  If expired: Refresh token
                  If invalid: Reject (401)
```

---

## 📈 Scaling from Development to Production

### Development (Local)
```
SQLite database
Debug = True
Secret key: dev key
No HTTPS
CORS: localhost only
Email: Console output
```

### Production (Render)
```
PostgreSQL database
Debug = False
Secret key: Secure random
HTTPS: Automatic
CORS: Production domains only
Email: SMTP (Gmail/SendGrid)
Encryption: Enabled
Logging: File-based
Monitoring: Sentry-ready
```

---

## 🎯 Files by Feature

### Authentication
- `login.html`, `signup.html`
- `auth.js`
- `views.py` - UserRegistrationView, UserLoginView
- `models.py` - CustomUser
- `serializers.py` - UserSerializer

### Dashboard
- `dashboard.html`
- `dashboard.js`
- `api.js` - Get users, metrics, goals
- `views.py` - UserViewSet
- `models.py` - HealthMetric, DailyGoal

### Mental Health
- `dashboard.html` (modal)
- `dashboard.js` (form handling)
- `api.js` - addMentalHealthCheckin()
- `views.py` - MentalHealthCheckinViewSet
- `models.py` - MentalHealthCheckin, MentalHealthAlert

### Family
- `family-dashboard.html`
- `family.js`
- `api.js` - getFamilyMembers()
- `views.py` - UserViewSet.family_members()
- `models.py` - CustomUser (family_head field)

### Alerts
- No UI file (notifications in background)
- `dashboard.js` (loads notifications)
- `api.js` - getNotifications()
- `views.py` - _create_alert(), _check_abnormal_vitals()
- `models.py` - AlertLog, MentalHealthAlert

---

## ✨ How to Customize

### Change Colors/Theme
Edit CSS variables at top of HTML files:
```css
:root {
    --primary: #FF6B4A;      /* Change this */
    --secondary: #34C7B4;    /* Change this */
    --accent: #FFC94D;       /* Change this */
}
```

### Add New Persona
1. Add to PERSONAS in settings.py
2. Create new dashboard theme (new HTML or CSS variant)
3. Add questions to getMentalHealthQuestions() in auth.js
4. Add to getPersonaColor() for family dashboard

### Add New Health Metric
1. Add to HealthMetric.METRIC_TYPES in models.py
2. Update dashboard.js renderMetrics() function
3. Add API endpoint if needed

### Add New Alert Type
1. Add to AlertLog.ALERT_TYPES in models.py
2. Update views.py alert logic
3. Add to frontend notification display

---

## 🎉 You Now Have Complete Understanding Of:

✅ Where every file is  
✅ What every file does  
✅ How files connect  
✅ Data flow through system  
✅ How to customize  
✅ How to scale to production  

**Ready to build and deploy!** 🚀
