# NeoFit — Lifeline Health & Fitness Tracking Ecosystem

**NeoFit/Lifeline** is a comprehensive, persona-adaptive health and fitness tracking application designed for individuals across all ages and life stages — from kids to seniors, including special support for pregnancy.

## 🎯 Core Features

✅ **Persona-Adaptive Dashboard** - Custom UI for Kid, Teen, Adult, Senior, Pregnancy  
✅ **Multi-User Family System** - Family Head overview, member data privacy  
✅ **Daily Health Tracking** - Goals, vitals, metrics with personalized insights  
✅ **Mental Health Check-ins** - Age-appropriate daily mood assessments  
✅ **Emergency Alert System** - Abnormal vitals, missed meds, mental health concerns  
✅ **Doctor & Emergency Contacts** - Build trusted healthcare network  
✅ **Medical Condition Tracking** - Hypertension, Diabetes, Asthma, Anxiety, Depression, etc.  
✅ **Data Privacy by Design** - Encrypted health data, role-based access  
✅ **Health Reports** - PDF exports for doctor visits  
✅ **OAuth Authentication** - Secure Google Sign-in  

## 🏗️ Tech Stack

**Backend**: Django 4.2 + PostgreSQL + DRF + JWT  
**Frontend**: Vanilla HTML/CSS/JS (Responsive)  
**Deployment**: Render.com (Free tier supported)  
**Database**: PostgreSQL  

## 📋 Quick Start

### Local Development

```bash
# 1. Setup Backend
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows
pip install -r backend_requirements.txt

# 2. Configure Database
createdb lifeline_db
cp .env.example .env
# Edit .env with your database credentials

# 3. Run Migrations
cd backend
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser

# 4. Start Development Server
python manage.py runserver
# Backend: http://localhost:8000

# 5. Frontend
# Open http://localhost:8000/frontend/login.html
```

### Environment Variables

Create `.env` file:
```
DEBUG=True
DJANGO_SECRET_KEY=your-secret-key
DB_NAME=lifeline_db
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
GOOGLE_OAUTH_CLIENT_ID=your-client-id
GOOGLE_OAUTH_CLIENT_SECRET=your-secret
```

## 🚀 Deployment (Render.com)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial: NeoFit Lifeline"
git branch -M main
git remote add origin https://github.com/rafiaaqasim-design/Lifeline.git
git push -u origin main
```

### Step 2: Deploy Backend on Render
1. Create account at render.com
2. New Web Service → Connect GitHub repository
3. Configure:
   - **Build Command**: `pip install -r backend_requirements.txt && python manage.py migrate`
   - **Start Command**: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`
   - **Environment Variables**: (Add from .env)

### Step 3: Create PostgreSQL Database
1. New PostgreSQL
2. Copy connection string to environment variables

### Step 4: Update Frontend URLs
Update `js/api.js`:
```javascript
const API_BASE_URL = 'https://your-render-app.onrender.com/api';
```

## 📊 Database Schema

### Core Models
- **CustomUser** - Extended user with persona, family links
- **MedicalCondition** - Track health conditions (requires doctor verification)
- **HealthMetric** - Daily vitals (encrypted)
- **DailyGoal** - Personalized daily goals
- **MentalHealthCheckin** - Age-appropriate mood assessments
- **MentalHealthAlert** - Alert escalation logic
- **EmergencyContact** - Emergency contact info
- **Doctor** - Healthcare provider info
- **AlertLog** - Complete notification history
- **Notification** - In-app notifications

## 🧠 Mental Health Logic

### Age-Specific Questions

**Kid (10-12)**: Worries? Sleep? Friends?  
**Teen (13-19)**: Stress (1-10)? Social life? Sleep?  
**Adult (20-59)**: Work stress? Anxiety? Sleep?  
**Senior (60+)**: Pain? Loneliness? Memory?  
**Pregnancy**: Energy? Symptoms? Support?  

### Alert Thresholds
- **Critical** (mood < 3): User → Family Head → Doctor
- **Warning** (mood < 5): User → Family Head
- **Normal** (mood ≥ 5): Logged, no alert

## 🚨 Emergency Alert Flow

```
Abnormal Vital Detected
        ↓
Check Age + Medical Condition
        ↓
Compare Against Threshold
        ↓
If Abnormal:
  User Email + In-App Alert
  ↓ (If minor)
  Family Head Alert
  ↓ (If critical)
  Emergency Contact + Doctor
```

## 🔐 Privacy & Security

- ✅ Encrypted sensitive health data
- ✅ Role-based access (Family Head vs. Members)
- ✅ User-controlled data sharing
- ✅ HIPAA-friendly design
- ✅ No third-party tracking
- ✅ Audit trail of all access (AlertLog)

## 📱 Persona Features

| Persona | Focus | Goals | Mental Health |
|---------|-------|-------|---------------|
| **Kid** | Gamification | Quests, streaks | Simple mood + 3 Qs |
| **Teen** | Social | Squad challenges | Stress/social/sleep |
| **Adult** | Metrics | Steps, cardio, logs | Work stress/anxiety |
| **Senior** | Simplicity | Meds, walks, checks | Pain/loneliness/memory |
| **Pregnancy** | Wellness | Kicks, yoga, vitals | Energy/symptoms/support |

## 🔑 Google OAuth Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create new project
3. Enable Google+ API
4. Create OAuth 2.0 Web Application credentials
5. Add redirect URIs: `http://localhost:8000`, `https://your-render-domain.com`
6. Copy Client ID & Secret to .env

## 📞 API Endpoints

### Auth
- `POST /api/auth/register/` - Create account
- `POST /api/auth/login/` - Email login
- `POST /api/auth/google/` - Google Sign-in

### Health
- `GET/POST /api/health/metrics/` - Vitals
- `GET/POST /api/health/goals/` - Daily goals
- `GET/POST /api/health/mental-checkins/` - Mental health
- `GET/POST /api/health/conditions/` - Medical conditions
- `GET/POST /api/health/doctors/` - Doctor management
- `GET/POST /api/health/emergency-contacts/` - Emergency contacts

### Users
- `GET /api/users/me/` - Current user
- `GET /api/users/family_members/` - Family (Family Head only)

## 🐛 Troubleshooting

**PostgreSQL connection refused**: Ensure DB is running and credentials in .env are correct

**CORS errors**: Check `CORS_ALLOWED_ORIGINS` in settings.py and API_BASE_URL in frontend

**OAuth errors**: Verify Client ID/Secret and redirect URIs in Google Console

**Database migration fails**: Run `python manage.py makemigrations` then `python manage.py migrate`

## 📁 Project Structure

```
Lifeline/
├── backend/
│   ├── config/
│   ├── apps/
│   │   ├── users/ (models, views, serializers)
│   │   ├── health/ (vitals, mental health, alerts)
│   │   └── family/ (family management)
│   └── manage.py
├── frontend/
│   ├── login.html
│   ├── signup.html
│   ├── dashboard.html
│   ├── family-dashboard.html
│   └── js/ (auth.js, api.js, dashboard.js, family.js)
├── .env.example
└── README.md
```

## 🗺️ Roadmap

- Mobile app (React Native)
- Wearable integration (Fitbit, Apple Watch)
- Telehealth integration
- AI health insights
- Advanced analytics
- Multi-language support

## 📄 License

MIT License

## 🙏 Support

- GitHub Issues: Bug reports & feature requests
- Email: support@lifeline.health

---

**Built with ❤️ for health-conscious families**  
**Privacy First. Data Secure. Health Empowered.**
