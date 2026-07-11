# 🚀 Complete Local Setup Guide - NeoFit Lifeline

## ⚡ QUICK START (10 minutes)

### Step 1: Copy All Files

Copy these files from the generated files to your project directory:

```
Your Project/
├── backend/
│   ├── config/
│   │   ├── __init__.py
│   │   ├── settings.py ✅ (COPY)
│   │   ├── urls.py ✅ (COPY)
│   │   └── wsgi.py
│   ├── apps/
│   │   ├── users/
│   │   │   ├── __init__.py
│   │   │   ├── models.py ✅ (COPY)
│   │   │   ├── views.py ✅ (COPY)
│   │   │   ├── serializers.py ✅ (COPY)
│   │   │   └── urls.py
│   │   ├── health/
│   │   │   ├── __init__.py
│   │   │   ├── models.py ✅ (COPY - use models.py content)
│   │   │   ├── views.py ✅ (COPY)
│   │   │   ├── serializers.py ✅ (COPY)
│   │   │   └── urls.py
│   │   └── family/
│   │       └── __init__.py
│   ├── manage.py
│   └── requirements.txt ✅ (COPY)
├── frontend/
│   ├── login.html ✅ (COPY)
│   ├── signup.html ✅ (COPY)
│   ├── dashboard.html ✅ (COPY)
│   ├── family-dashboard.html ✅ (COPY)
│   └── js/
│       ├── auth.js ✅ (COPY)
│       ├── api.js ✅ (COPY)
│       ├── dashboard.js ✅ (COPY)
│       └── family.js ✅ (COPY)
├── .env ✅ (Create from .env.example)
└── .gitignore ✅ (COPY)
```

### Step 2: Install Requirements

```bash
# Create virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r backend_requirements.txt
```

### Step 3: Setup PostgreSQL

**Option A: Using PostgreSQL installed locally**

```bash
# Create database
createdb lifeline_db

# Create user (if not exists)
psql -U postgres
# In psql:
CREATE USER lifeline WITH PASSWORD 'lifeline123';
ALTER ROLE lifeline SET client_encoding TO 'utf8';
ALTER ROLE lifeline SET default_transaction_isolation TO 'read committed';
ALTER ROLE lifeline SET default_transaction_deferrable TO on;
ALTER ROLE lifeline SET default_transaction_deferrable TO on;
ALTER ROLE lifeline SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE lifeline_db TO lifeline;
\q
```

**Option B: Using SQLite (simpler, no PostgreSQL needed)**

Skip PostgreSQL setup. In settings.py, use:
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

### Step 4: Create .env File

```bash
cp .env.example .env
```

Edit `.env`:
```
DEBUG=True
DJANGO_SECRET_KEY=dev-secret-key-12345
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (if using PostgreSQL)
DB_ENGINE=django.db.backends.postgresql
DB_NAME=lifeline_db
DB_USER=lifeline
DB_PASSWORD=lifeline123
DB_HOST=localhost
DB_PORT=5432

# Or comment out DB settings if using SQLite

# Optional (not needed for local testing)
GOOGLE_OAUTH_CLIENT_ID=optional
GOOGLE_OAUTH_CLIENT_SECRET=optional
EMAIL_HOST_USER=optional
EMAIL_HOST_PASSWORD=optional
```

### Step 5: Initialize Database

```bash
cd backend
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
# Follow prompts:
# Username: admin
# Email: admin@test.com
# Password: admin123
```

### Step 6: Start Backend

```bash
python manage.py runserver
# Backend running at http://localhost:8000
```

### Step 7: Open Frontend (New Terminal)

```bash
# Don't close the backend terminal!
# In a new terminal, go to your project root

# You can use Python's built-in server for frontend
cd frontend
python -m http.server 3000

# Or just open HTML files directly in browser:
# http://localhost:8000/frontend/login.html
```

### Step 8: Access the App

Open browser to:
```
http://localhost:8000/frontend/login.html
```

---

## 📝 Create Test Accounts

### Test User 1: Kid
```
Email: kid@test.com
Password: Test123!
First Name: Champ
Last Name: Kids
Date of Birth: 2014-05-15
Gender: M
Persona: Kid (10-12)
```

### Test User 2: Teen
```
Email: teen@test.com
Password: Test123!
First Name: Alex
Last Name: Teen
Date of Birth: 2008-08-20
Gender: M
Persona: Teen (13-19)
```

### Test User 3: Adult (Family Head)
```
Email: adult@test.com
Password: Test123!
First Name: David
Last Name: Adult
Date of Birth: 1990-01-10
Gender: M
Persona: Adult
is_family_head: True  # Set in Django admin
```

### Test User 4: Senior
```
Email: senior@test.com
Password: Test123!
First Name: Robert
Last Name: Senior
Date of Birth: 1955-03-25
Gender: M
Persona: Senior (60+)
```

### Test User 5: Pregnancy
```
Email: pregnancy@test.com
Password: Test123!
First Name: Priya
Last Name: Mama
Date of Birth: 1995-07-12
Gender: F
Persona: Pregnancy
```

---

## 🧪 Full Testing Workflow

### 1. Test Login/Signup
- [ ] Go to http://localhost:8000/frontend/signup.html
- [ ] Create account with any persona
- [ ] Login with credentials
- [ ] Should redirect to dashboard

### 2. Test Dashboard (For Each Persona)
- [ ] Login as Kid → See gamified dashboard
- [ ] Login as Teen → See modern dashboard
- [ ] Login as Adult → See professional dashboard
- [ ] Login as Senior → See simplified dashboard
- [ ] Login as Pregnancy → See supportive dashboard
- [ ] Notice completely different UI for each

### 3. Test Goals Tracking
- [ ] Click checkboxes to mark goals complete
- [ ] Should toggle between checked/unchecked
- [ ] Open developer console (F12) to see API calls

### 4. Test Mental Health Check-in
- [ ] Modal should appear after ~2 seconds or refresh
- [ ] Adjust mood slider (1-10)
- [ ] See how mood display updates
- [ ] Add some notes
- [ ] Click "Save Check-in"
- [ ] Check browser console for API call

### 5. Test Notifications
- [ ] Click notification bell (🔔) in top right
- [ ] Should show notifications
- [ ] Each notification can be marked as read

### 6. Test Doctor/Emergency Contacts
- [ ] Click "My Doctors" button
- [ ] Click "Emergency" button
- [ ] These integrate with backend APIs

### 7. Test Family Dashboard (if Family Head)
- [ ] Click user avatar → Click "Family"
- [ ] Should see all family members
- [ ] See aggregate data (no private medical info)
- [ ] See action items that need attention

### 8. Test Menu Navigation
- [ ] Click user avatar in top right
- [ ] See dropdown menu
- [ ] Test Profile, Settings, Logout

### 9. Test Responsive Design
- [ ] Open DevTools (F12)
- [ ] Toggle device toolbar (Ctrl+Shift+M)
- [ ] Test on Mobile (375px), Tablet (768px), Desktop
- [ ] All should look good

### 10. Test API Connection
In browser console (F12):
```javascript
// Test API call
fetch('http://localhost:8000/api/users/me/', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('access_token')}`
  }
})
.then(r => r.json())
.then(d => console.log(d));
```

---

## 🔧 Troubleshooting

### "Port 8000 already in use"
```bash
# Use different port
python manage.py runserver 8001
```

### "ModuleNotFoundError: No module named 'rest_framework'"
```bash
pip install -r backend_requirements.txt
```

### "psycopg2 error: could not translate host name"
Database not configured. Use SQLite or check PostgreSQL connection string.

### "No migrations detected"
```bash
python manage.py makemigrations users health family
python manage.py migrate
```

### Frontend shows "Can't connect to API"
1. Check backend is running (`python manage.py runserver`)
2. Check `API_BASE_URL` in `js/api.js` matches backend URL
3. Check browser console for exact error

### Styling looks wrong
1. Hard refresh browser: Ctrl+Shift+R or Cmd+Shift+R
2. Clear browser cache

### Login not working
1. Check if user was created in Django admin
2. Check credentials match exactly
3. Check browser console for error message

---

## 📊 Django Admin Panel

Access at: `http://localhost:8000/admin/`

Login with superuser credentials you created.

Here you can:
- Create/edit users
- Create test medical conditions
- Create health metrics
- View/manage all data
- Add users to families
- Set family heads

**Admin Tasks:**
1. Create 5 test users (as listed above)
2. Make "David" a family head
3. Assign other users as family members
4. Create some medical conditions
5. Add some health metrics

---

## 🎯 What to Test & What to Look For

### Visual Design ✓
- [ ] Login page looks professional
- [ ] Each dashboard theme is completely different
- [ ] Colors match the design system
- [ ] Typography is clean
- [ ] Layout is responsive

### Functionality ✓
- [ ] Auth works (signup/login)
- [ ] Goals can be marked complete
- [ ] Mental health check-in modal appears
- [ ] Chat bubble updates based on persona
- [ ] Family dashboard shows all members
- [ ] Notifications work

### Age-Specific Personalization ✓
- [ ] Kid dashboard: Colorful, playful, emojis
- [ ] Teen dashboard: Modern, social
- [ ] Adult dashboard: Professional, data
- [ ] Senior dashboard: Large text, simple
- [ ] Pregnancy dashboard: Supportive

### Data Privacy ✓
- [ ] Each user only sees their own data
- [ ] Family Head sees aggregate only
- [ ] Login/Logout properly isolates sessions
- [ ] No data leakage between users

### API Integration ✓
- [ ] Network tab shows API calls
- [ ] Responses are correct
- [ ] Errors handled gracefully

---

## 📱 Live Testing Checklist

- [ ] **Authentication**: Signup, Login, Logout work
- [ ] **Personas**: All 5 personas show different UIs
- [ ] **Dashboard**: Displays correctly for logged-in user
- [ ] **Goals**: Can mark complete/incomplete
- [ ] **Mental Health**: Check-in modal works, saves data
- [ ] **Vitals**: Displays health metrics
- [ ] **Family**: Head can see all members
- [ ] **Notifications**: Bell shows count, can mark read
- [ ] **Responsive**: Works on mobile/tablet/desktop
- [ ] **Navigation**: Menu works, logout works
- [ ] **Styling**: No layout breaks, colors correct
- [ ] **Console**: No JavaScript errors
- [ ] **Network**: API calls working (check Network tab)

---

## 🎬 Demo Flow (10 minutes)

Perfect sequence to demo the app:

1. **Signup as Adult** → Shows signup flow
2. **Login** → Shows adult dashboard
3. **Mark a goal complete** → Shows interactivity
4. **Trigger mental health check-in** → Shows modal
5. **Logout**
6. **Login as Kid** → Shows completely different UI
7. **Logout**
8. **Login as Adult again** → Access family dashboard
9. **View family members** → Shows all members
10. **Show admin panel** → Demonstrates data management

---

## 🚀 Next Steps After Local Testing

1. ✅ Test locally (all features working?)
2. ✅ Create sample data (test accounts, goals, metrics)
3. ✅ Verify all 5 personas work differently
4. ✅ Test mental health alerts
5. ✅ Test family functionality
6. ✅ Get Google OAuth credentials (for production)
7. ✅ Configure email SMTP (for production)
8. ✅ Push to GitHub
9. ✅ Deploy to Render
10. ✅ Go live!

---

## 📞 Common Questions

**Q: Do I need PostgreSQL?**
A: For development, SQLite is fine. Production recommends PostgreSQL.

**Q: Can I test without creating a backend?**
A: Frontend pages load, but API calls will fail. Backend is needed for full testing.

**Q: How long does setup take?**
A: About 10-15 minutes first time. Mostly waiting for pip install.

**Q: Can I access from my phone?**
A: Yes! After backend is running, access from other device:
```
http://<your-computer-ip>:8000/frontend/login.html
```

**Q: What if I get stuck?**
A: Check error messages in:
1. Terminal (backend errors)
2. Browser console (frontend errors)
3. Network tab (API errors)

---

## 🎉 Ready to See the Full App?

Follow the steps above and in 10 minutes you'll have:

✅ Fully functioning backend  
✅ All 5 persona dashboards working  
✅ Mental health check-ins  
✅ Goal tracking  
✅ Family management  
✅ Complete admin interface  

**Go build and test!** 🚀
