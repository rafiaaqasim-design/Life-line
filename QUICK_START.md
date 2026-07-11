# NeoFit Lifeline - Quick Start Guide

## 🚀 Get Started in 5 Steps

### Step 1: Prepare Your Local Environment

```bash
# Create project directory
mkdir Lifeline && cd Lifeline

# Create virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r backend_requirements.txt

# Setup PostgreSQL (or use existing database)
createdb lifeline_db
```

### Step 2: Configure Environment

```bash
# Copy template
cp .env.example .env

# Edit .env with your settings
# Required:
# - DB_NAME=lifeline_db
# - DB_USER=postgres
# - DB_PASSWORD=your_password
# - GOOGLE_OAUTH_CLIENT_ID=your_client_id
# - GOOGLE_OAUTH_CLIENT_SECRET=your_secret
```

### Step 3: Initialize Database

```bash
cd backend
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser  # Create admin account
```

### Step 4: Start Backend

```bash
python manage.py runserver
# Running on http://localhost:8000
```

### Step 5: Open Frontend

1. Visit `http://localhost:8000/frontend/signup.html`
2. Create test account (choose a persona: kid, teen, adult, senior, pregnancy)
3. Login and explore dashboard!

---

## 📝 What You Have

### ✅ Complete Backend
- Django REST API with JWT authentication
- PostgreSQL database models (10+ models)
- Encrypted health data storage
- Email notification system
- Mental health alert logic
- Family management system

### ✅ Complete Frontend
- Responsive login/signup pages
- Persona-adaptive dashboards (5 themes)
- Mental health check-in modal
- Family overview dashboard
- Interactive UI with charts

### ✅ Complete Documentation
- LIFELINE_README.md - Full project docs
- GITHUB_SETUP.md - Deployment guide
- IMPLEMENTATION_SUMMARY.md - What's built
- This guide - Quick setup

---

## 🔑 Key Credentials to Get

### 1. Google OAuth
Go to: https://console.cloud.google.com
1. Create project
2. Enable "Google+ API"
3. Create OAuth 2.0 Web Application credentials
4. Add redirect URIs:
   - http://localhost:8000
   - http://localhost:3000 (frontend)
5. Copy Client ID & Secret to .env

### 2. Email SMTP (Gmail)
1. Enable 2FA on Gmail
2. Create App Password: https://myaccount.google.com/apppasswords
3. Copy to .env:
   ```
   EMAIL_HOST_USER=your-email@gmail.com
   EMAIL_HOST_PASSWORD=<app-password>
   ```

---

## 📊 Database Structure

### Core Models Created:
```
CustomUser (Extended user model)
├── MedicalCondition
├── HealthMetric
├── DailyGoal
├── MentalHealthCheckin
├── MentalHealthAlert
├── EmergencyContact
├── Doctor
├── AlertLog
├── HealthReport
└── Notification
```

All models support:
- ✅ Data encryption (sensitive fields)
- ✅ Audit trails
- ✅ Role-based access
- ✅ User-controlled sharing

---

## 🧪 Test Accounts to Create

### Test User 1: Kid
```
Email: kid@test.com
Password: TestPassword123!
Persona: Kid (10-12)
First Name: Champ
```

### Test User 2: Teen
```
Email: teen@test.com
Password: TestPassword123!
Persona: Teen (13-19)
First Name: Alex
```

### Test User 3: Adult (Family Head)
```
Email: adult@test.com
Password: TestPassword123!
Persona: Adult
First Name: David
is_family_head: true  # Set in Django admin
```

---

## 🔄 API Endpoints Quick Reference

```bash
# Authentication
POST /api/auth/register/
POST /api/auth/login/
POST /api/token/refresh/

# User
GET  /api/users/me/
GET  /api/users/family_members/

# Health
POST /api/health/metrics/
GET  /api/health/goals/
POST /api/health/mental-checkins/

# Contacts
GET  /api/health/doctors/
GET  /api/health/emergency-contacts/

# Notifications
GET  /api/health/notifications/
POST /api/health/notifications/mark_read/
```

---

## 🧠 Mental Health Alert Examples

### Check-in Triggered When:
- User hasn't done daily mental health check-in
- Usually prompted on dashboard load

### Alert Examples:
```
Kid (mood = 2):
"Critical mental health alert for Champ: Mood score is 2"
→ Notifies: Kid → Parent → Doctor

Teen (mood = 4):
"Mental health warning for Alex: Mood score is 4"
→ Notifies: Teen → Parent

Adult (mood = 3):
"Critical alert for David: Mood score is 3"
→ Notifies: Emergency Contact → Doctor
```

---

## 🚨 Vital Alert Examples

### Hypertension Scenario:
```
Adult user records: BP 180/110
User has medical condition: Hypertension
Age-specific threshold: 110-140 for normal
→ ALERT: Abnormal blood pressure detected
→ Send email to user
→ Log in AlertLog
→ If critical: Notify emergency contact + doctor
```

### Kid Scenario:
```
Kid records: Heart rate 120 bpm
Age-specific normal: 70-100 bpm
→ ALERT: Elevated heart rate
→ Send to parent (Family Head)
→ Log in system
```

---

## 📱 Testing Each Persona

### Kid Dashboard
- Shows: Goals (quests), vitals, playful language
- Features: Streak badge, sticker counter
- Sample goals: Drink water, active play, brush teeth

### Teen Dashboard  
- Shows: Squad challenges, mood tracking, personal metrics
- Features: Achievement badges, squad rank
- Sample goals: 10k steps, mental check-in, workout

### Adult Dashboard
- Shows: Professional metrics, clear insights
- Features: Appointment tracking, doctor coordination
- Sample goals: 8k steps, 30min cardio, blood pressure log

### Senior Dashboard
- Shows: Large text, simple interface
- Features: Medication reminders, family notifications
- Sample goals: Morning meds, 15min walk, doctor visits

### Pregnancy Dashboard
- Shows: Trimester-aware content, kick counter
- Features: OB appointment tracking, prenatal timeline
- Sample goals: Prenatal vitamin, kick counter, yoga

---

## 🐛 Common Issues & Fixes

### "ModuleNotFoundError: No module named 'django'"
```bash
pip install -r backend_requirements.txt
```

### "psycopg2: connection to server failed"
```bash
# Check PostgreSQL is running
# Update .env with correct DB credentials
# Or create database: createdb lifeline_db
```

### "CORS error in frontend"
- Check API_BASE_URL in js/api.js matches backend
- Check CORS_ALLOWED_ORIGINS in settings.py

### "Google OAuth not working"
- Verify Client ID/Secret in .env
- Check redirect URIs in Google Cloud Console
- Clear browser cache and cookies

### "Email not sending"
- Verify SMTP credentials in .env
- Check Gmail app password (not regular password)
- Enable "Less secure apps" if needed

---

## 📈 Deployment Checklist

Before going to production:

- [ ] Generate secure Django SECRET_KEY
- [ ] Set DEBUG=False
- [ ] Configure allowed hosts
- [ ] Set up email SMTP properly
- [ ] Get Google OAuth credentials
- [ ] Test all authentication flows
- [ ] Test mental health alert system
- [ ] Test family dashboard
- [ ] Push to GitHub
- [ ] Deploy to Render (see GITHUB_SETUP.md)

---

## 🎯 Development Roadmap

### Week 1: Local Testing
- [x] Setup local environment
- [x] Test authentication
- [x] Test dashboard
- [ ] Create test data
- [ ] Test all personas

### Week 2: Refinement
- [ ] Add unit tests
- [ ] Performance optimization
- [ ] UI polish
- [ ] Documentation review
- [ ] Security audit

### Week 3: Deployment
- [ ] Push to GitHub
- [ ] Deploy to Render
- [ ] Domain configuration
- [ ] Production testing
- [ ] Launch!

---

## 💡 Tips & Tricks

### Quick Test Data Creation
```python
# In Django shell: python manage.py shell
from users.models import CustomUser, DailyGoal
from django.utils import timezone

user = CustomUser.objects.create(
    username='testuser',
    email='test@example.com',
    persona='adult'
)
user.set_password('password123')
user.save()

# Create goals
DailyGoal.objects.create(
    user=user,
    goal_text='Walk 8,000 steps',
    goal_type='steps',
    target_value=8000,
    date=timezone.now().date()
)
```

### Database Reset (Dev Only)
```bash
# Drop and recreate database
dropdb lifeline_db
createdb lifeline_db
python manage.py migrate
python manage.py createsuperuser
```

### View Admin Interface
```
http://localhost:8000/admin/
# Login with superuser credentials
# Manage users, conditions, alerts, etc.
```

### Access Django Shell
```bash
python manage.py shell
# Interact with models directly
# Useful for testing and debugging
```

---

## 🔗 Important Files Reference

| File | Purpose |
|------|---------|
| `models.py` | Database schema (all models) |
| `views.py` | API endpoints logic |
| `serializers.py` | Data validation/serialization |
| `settings.py` | Django configuration |
| `urls.py` | URL routing |
| `login.html` | Login page |
| `signup.html` | Registration page |
| `dashboard.html` | Main dashboard |
| `family-dashboard.html` | Family overview |
| `auth.js` | Authentication utilities |
| `api.js` | API wrapper |
| `dashboard.js` | Dashboard logic |
| `family.js` | Family dashboard logic |
| `.env.example` | Environment variables template |
| `LIFELINE_README.md` | Complete documentation |
| `GITHUB_SETUP.md` | Deployment guide |

---

## 🆘 Getting Help

1. **Read Documentation**
   - LIFELINE_README.md - Full docs
   - GITHUB_SETUP.md - Deployment help
   - IMPLEMENTATION_SUMMARY.md - What's built

2. **Check Django Logs**
   ```bash
   tail -f logs/lifeline.log
   ```

3. **Browser Console (F12)**
   - Check for JavaScript errors
   - Inspect Network tab for API calls
   - See console messages

4. **Django Admin Panel**
   - http://localhost:8000/admin/
   - View and manage all data
   - Check user status

5. **GitHub Issues**
   - Document the issue clearly
   - Include error messages
   - Describe steps to reproduce

---

## 🎉 You're Ready!

You now have a complete health tracking ecosystem ready to:

✨ Serve individuals across all life stages  
🔒 Protect sensitive health data  
🧠 Monitor mental wellness  
⚠️ Alert on health concerns  
👨‍👩‍👧‍👦 Coordinate family care  
☁️ Deploy to production  

**Next Step**: Run `python manage.py runserver` and explore!

---

**Questions?** Check LIFELINE_README.md or IMPLEMENTATION_SUMMARY.md

**Happy coding! 🚀**
