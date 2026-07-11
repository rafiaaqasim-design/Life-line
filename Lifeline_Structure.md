# Lifeline - Health & Fitness Ecosystem
## Complete Project Structure

```
lifeline/
├── backend/
│   ├── config/
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   ├── apps/
│   │   ├── users/
│   │   │   ├── models.py
│   │   │   ├── views.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   ├── health/
│   │   │   ├── models.py
│   │   │   ├── views.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   ├── family/
│   │   │   ├── models.py
│   │   │   ├── views.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   ├── requirements.txt
│   ├── manage.py
│   ├── .env.example
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── signup.html
│   ├── dashboard.html
│   ├── family-dashboard.html
│   ├── css/
│   │   ├── styles.css
│   │   ├── theme.css
│   ├── js/
│   │   ├── auth.js
│   │   ├── api.js
│   │   ├── dashboard.js
│   │   ├── family.js
│   │   ├── mental-health.js
│   │   ├── utils.js
├── README.md
├── DEPLOYMENT.md
├── .gitignore
└── docker-compose.yml (optional)
```

## Features Implemented:
1. ✅ OAuth Authentication (Google Sign-in)
2. ✅ Multi-user family system (Family Head + Members)
3. ✅ Data isolation (each user's data private)
4. ✅ Persona-adaptive dashboards (Kid, Teen, Adult, Senior, Pregnancy)
5. ✅ Age-wise medical condition tracking
6. ✅ Mental health daily check-ins
7. ✅ Emergency contact + Doctor loop
8. ✅ Email + In-app alerts
9. ✅ Family dashboard (Head only)
10. ✅ Health metrics & goals
11. ✅ PDF reports for doctors
12. ✅ Responsive design (mobile + desktop)

## Medical Conditions Tracked:
- Hypertension (High Blood Pressure)
- Diabetes (Type 1, Type 2)
- Asthma
- Anxiety Disorder
- Depression
- Arthritis
- Heart Condition

**Note:** All medical conditions require Doctor's consultation for proper diagnosis.
