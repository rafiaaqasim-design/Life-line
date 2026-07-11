# GitHub Setup & Deployment Guide for Lifeline

## 📝 Step 1: Create GitHub Repository

### 1.1 Initialize Git in Local Project

Navigate to your project directory and initialize git:

```bash
cd /path/to/Lifeline
git init
git add .
git commit -m "Initial commit: NeoFit Lifeline - Persona-adaptive health tracking ecosystem"
```

### 1.2 Create Repository on GitHub

1. Go to [github.com](https://github.com)
2. Sign in with your account
3. Click **"+"** → **"New repository"**
4. **Repository name**: `Lifeline`
5. **Description**: "NeoFit - Persona-adaptive health & fitness tracking with family dashboard, mental health checks, and emergency alerts"
6. **Visibility**: Public (or Private if preferred)
7. **Initialize**: Do NOT initialize with README/gitignore (we already have files)
8. Click **"Create repository"**

### 1.3 Add Remote and Push

```bash
git branch -M main
git remote add origin https://github.com/rafiaaqasim-design/Lifeline.git
git push -u origin main
```

---

## 🚀 Step 2: Deploy Backend to Render

### 2.1 Create Render Account

1. Go to [render.com](https://render.com)
2. Click **"Sign up"**
3. Choose **"Continue with GitHub"**
4. Authorize Render to access your GitHub repositories

### 2.2 Deploy Web Service (Backend)

1. In Render Dashboard, click **"New +"** → **"Web Service"**
2. Select your **Lifeline** repository
3. Configure settings:

   | Setting | Value |
   |---------|-------|
   | **Name** | lifeline-backend |
   | **Environment** | Python 3.9 |
   | **Region** | (choose closest to you) |
   | **Branch** | main |
   | **Build Command** | `pip install -r backend_requirements.txt && python backend/manage.py migrate` |
   | **Start Command** | `gunicorn --chdir backend config.wsgi:application --bind 0.0.0.0:$PORT` |

4. Click **"Create Web Service"**

### 2.3 Add Environment Variables

Once service is created, go to **Environment** tab and add:

```
DEBUG=False
DJANGO_SECRET_KEY=<generate-secure-key>
ALLOWED_HOSTS=lifeline-backend.onrender.com
SECRET_KEY=<same-as-above>

# Database (will add after creating PostgreSQL)
DB_HOST=<postgres-host>
DB_NAME=<postgres-db>
DB_USER=<postgres-user>
DB_PASSWORD=<postgres-password>

# Google OAuth
GOOGLE_OAUTH_CLIENT_ID=<your-client-id>
GOOGLE_OAUTH_CLIENT_SECRET=<your-client-secret>

# Email
EMAIL_HOST_USER=<your-email>
EMAIL_HOST_PASSWORD=<app-password>

# Frontend URL
FRONTEND_URL=https://lifeline-frontend.onrender.com
```

**Note**: Generate a secure Django secret key:
```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

---

## 🗄️ Step 3: Create PostgreSQL Database

### 3.1 Create Database Service

1. In Render Dashboard, click **"New +"** → **"PostgreSQL"**
2. Configure:

   | Setting | Value |
   |---------|-------|
   | **Name** | lifeline-db |
   | **Database** | lifeline |
   | **User** | postgres |
   | **Region** | (same as backend) |
   | **Plan** | Free (or Starter if needed) |

3. Click **"Create Database"**

### 3.2 Copy Connection String

Once created, copy the **Internal Database URL**:
- Format: `postgresql://user:password@hostname:5432/dbname`

### 3.3 Update Backend Environment Variables

Add to backend service environment variables:

```
DB_HOST=<internal-hostname>
DB_NAME=lifeline
DB_USER=postgres
DB_PASSWORD=<password>
```

---

## 🎨 Step 4: Deploy Frontend

### 4.1 Create Frontend Web Service

1. In Render Dashboard, click **"New +"** → **"Web Service"**
2. Select **Lifeline** repository
3. Configure:

   | Setting | Value |
   |---------|-------|
   | **Name** | lifeline-frontend |
   | **Environment** | Python (or Node if using npm) |
   | **Region** | (same as backend) |
   | **Build Command** | `echo "Frontend ready"` |
   | **Start Command** | `python -m http.server 3000` |

4. Click **"Create Web Service"**

### 4.2 Configure Frontend Root Directory

1. Go to **Settings** tab
2. Set **Root Directory**: `frontend`

### 4.3 Add Environment Variables

```
API_BASE_URL=https://lifeline-backend.onrender.com/api
```

---

## ⚙️ Step 5: Update Configuration

### 5.1 Update Backend Settings

Edit `backend/config/settings.py`:

```python
ALLOWED_HOSTS = ['lifeline-backend.onrender.com', 'localhost']

CORS_ALLOWED_ORIGINS = [
    'https://lifeline-frontend.onrender.com',
    'http://localhost:3000',
]
```

### 5.2 Update Frontend API URL

Edit `frontend/js/api.js`:

```javascript
const API_BASE_URL = 'https://lifeline-backend.onrender.com/api';
```

### 5.3 Update Google OAuth Redirect URIs

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. Go to **Credentials** → **OAuth 2.0 Client IDs**
4. Edit your Web application
5. Add **Authorized redirect URIs**:
   - `https://lifeline-backend.onrender.com`
   - `https://lifeline-frontend.onrender.com`
   - `http://localhost:8000`
   - `http://localhost:3000`

---

## ✅ Step 6: Verify Deployment

### 6.1 Check Backend Health

```bash
curl https://lifeline-backend.onrender.com/api/users/me/
# Should return 401 (Unauthorized) - which means API is working
```

### 6.2 Test Frontend

1. Visit `https://lifeline-frontend.onrender.com/login.html`
2. Should display login page
3. Try signing up with test account

### 6.3 Test API Connection

```bash
# In frontend console (F12):
fetch('https://lifeline-backend.onrender.com/api/auth/register/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'testuser',
    email: 'test@example.com',
    password: 'testpass123',
    password2: 'testpass123',
    first_name: 'Test',
    last_name: 'User',
    date_of_birth: '2000-01-01',
    gender: 'M',
    persona: 'adult'
  })
})
.then(r => r.json())
.then(d => console.log(d));
```

---

## 📊 Step 7: Database Setup

### 7.1 Run Initial Migrations

Once backend is deployed, Render should auto-run migrations. If not:

1. In Render Dashboard, go to **Backend service** → **Shell**
2. Run:
   ```bash
   python backend/manage.py migrate
   python backend/manage.py createsuperuser
   ```

### 7.2 Create Admin User

```bash
python backend/manage.py createsuperuser
# Follow prompts
```

### 7.3 Access Django Admin

Visit: `https://lifeline-backend.onrender.com/admin/`

---

## 🔧 Step 8: Continuous Deployment

Render automatically redeploys when you push to GitHub:

```bash
# Make changes locally
git add .
git commit -m "Feature: Add mental health alerts"
git push origin main

# Render automatically builds and deploys!
```

To monitor deployment:
1. Go to Render Dashboard
2. Click on service → **Logs**
3. Watch build and deployment progress

---

## 🐛 Troubleshooting Deployment

### Backend won't start

**Check logs**: Services → Backend → Logs
- **"ModuleNotFoundError"**: Missing dependency in `requirements.txt`
- **"psycopg2"**: PostgreSQL not connected properly

**Solution**:
```bash
pip freeze > backend_requirements.txt
git add backend_requirements.txt
git commit -m "Update requirements"
git push origin main
```

### Frontend can't connect to backend

**Error**: "CORS policy: No 'Access-Control-Allow-Origin' header"

**Solution**:
1. Check `API_BASE_URL` in `js/api.js`
2. Check `CORS_ALLOWED_ORIGINS` in Django settings
3. Verify backend is running

### Database connection fails

**Check**:
- Database service is running (Render Dashboard)
- `DB_HOST` is internal hostname (not external)
- Credentials match database creation

### OAuth not working

**Check**:
- Google Client ID/Secret correct
- Redirect URIs include both frontend and backend domains
- HTTPS enabled

---

## 🔐 Step 9: Security Checklist

Before going to production:

- [ ] Set `DEBUG=False` in backend
- [ ] Generate unique `DJANGO_SECRET_KEY`
- [ ] Use strong passwords for database
- [ ] Enable HTTPS (Render does by default)
- [ ] Set up email properly (SMTP credentials)
- [ ] Add rate limiting to APIs
- [ ] Enable CSRF protection
- [ ] Rotate OAuth credentials periodically
- [ ] Set up logging and monitoring
- [ ] Regular backups of PostgreSQL

---

## 📈 Step 10: Monitoring & Logs

### View Logs

1. **Backend Logs**:
   - Render Dashboard → Backend → Logs
   - Filter by date/time

2. **Frontend Logs**:
   - Browser Console (F12)
   - Network tab for API calls

### Set Up Alerts

1. Go to **Settings** in Render
2. Enable **Email notifications** for:
   - Failed deployments
   - Errors

---

## 🔄 Step 11: Updates & Rollback

### Deploy Updates

```bash
# Make changes
git add .
git commit -m "Update: Feature X"
git push origin main

# Automatically deploys on Render
```

### Rollback to Previous Version

1. Go to Render Service → **Deployments**
2. Find previous working deployment
3. Click **"Redeploy"**

---

## 📞 Useful Links

- **GitHub**: https://github.com/rafiaaqasim-design/Lifeline
- **Render Dashboard**: https://dashboard.render.com
- **Google Cloud Console**: https://console.cloud.google.com
- **Django Documentation**: https://docs.djangoproject.com
- **PostgreSQL Docs**: https://www.postgresql.org/docs

---

## ✨ Next Steps

After successful deployment:

1. **Custom Domain**: Render allows custom domains
2. **SSL Certificate**: Automatic with Render
3. **CDN**: Add CloudFlare for faster content delivery
4. **Monitoring**: Set up Sentry for error tracking
5. **Analytics**: Optional Google Analytics
6. **Backup Strategy**: Regular PostgreSQL backups

---

**Congratulations! NeoFit Lifeline is now live! 🎉**

For issues or questions, check GitHub Issues or reach out to support@lifeline.health
