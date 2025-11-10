# CropGuardAI Dashboard Setup Guide

## 🌾 Complete Guide to Running the Full CropGuardAI Dashboard

This guide will help you set up and run all components of the CropGuardAI system for a fully functional dashboard experience.

## 🏗️ System Architecture

CropGuardAI consists of three main components:
1. **Flask Authentication Backend** (Port 5000) - Handles user registration, login, OTP verification
2. **FastAPI ML Backend** (Port 8000) - Handles ML predictions, weather data, crop analysis
3. **Next.js Frontend** (Port 3000) - User interface and dashboard

## 📋 Prerequisites

Before starting, ensure you have:
- **Python 3.8+** installed and in PATH
- **Node.js 16+** installed and in PATH  
- **npm** (comes with Node.js)
- **Git** (optional, for version control)

## 🚀 Quick Start (Automated)

### Option 1: Use the Startup Script
1. Navigate to the project root directory
2. Double-click `start-servers.bat`
3. Wait for all servers to start (takes 30-60 seconds)
4. Open http://localhost:3000 in your browser

### Option 2: Manual Setup (Recommended for Development)

## 🛠️ Manual Setup Instructions

### Step 1: Install Python Dependencies

#### For Flask Authentication Backend:
```bash
cd backend/flask_backend/auth-backend
pip install -r requirement.txt
```

#### For FastAPI ML Backend:
```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Install Node.js Dependencies

```bash
cd frontend
npm install
```

### Step 3: Configure Environment Variables

#### Flask Backend Configuration:
Create `.env` file in `backend/flask_backend/auth-backend/`:
```env
# Email Configuration (for OTP)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_DEFAULT_SENDER=your-email@gmail.com

# Database
DATABASE_URL=sqlite:///cropguard_users.db

# Security
SECRET_KEY=your-secret-key-here
```

**Important**: Use Gmail App Password, not regular password!
1. Go to Gmail Settings > Security > 2-Step Verification
2. Generate App Password for "Mail"
3. Use the 16-character code (remove spaces)

#### Weather API Configuration:
For weather features, you'll need an OpenWeatherMap API key:
1. Sign up at https://openweathermap.org/api
2. Get your free API key
3. Set it in your environment or update the backend code

### Step 4: Start the Servers

#### Terminal 1 - Flask Authentication Backend:
```bash
cd backend/flask_backend/auth-backend
python app.py
```
✅ Should run on http://localhost:5000

#### Terminal 2 - FastAPI ML Backend:
```bash
cd backend
python -m uvicorn api:app --host 0.0.0.0 --port 8000 --reload
```
✅ Should run on http://localhost:8000

#### Terminal 3 - Next.js Frontend:
```bash
cd frontend
npm run dev
```
✅ Should run on http://localhost:3000

## 🎯 Dashboard Features

### ✨ Fully Working Features:

#### Authentication System:
- ✅ User Registration with OTP verification
- ✅ Email sending via SMTP
- ✅ Secure login/logout
- ✅ Session management

#### Dashboard Analytics:
- ✅ Real-time detection statistics
- ✅ Disease frequency analysis
- ✅ Health vs diseased crop ratios
- ✅ AI confidence metrics

#### Crop Analysis:
- ✅ Image upload and ML prediction
- ✅ Disease detection with confidence scores
- ✅ Crop type identification
- ✅ Detection history storage

#### Weather Integration:
- ✅ Real-time weather data
- ✅ Location-based weather
- ✅ Agricultural weather metrics
- ✅ Weather-based crop recommendations

#### Data Management:
- ✅ User-specific detection history
- ✅ Export capabilities
- ✅ Data persistence
- ✅ Analytics and insights

### 📊 Dashboard Sections:

1. **Overview Cards**: Total scans, healthy crops, issues found, AI accuracy
2. **Quick Actions**: Direct access to detect, history, weather, fertilizer tools
3. **Recent Detections**: Latest crop analysis results with confidence scores
4. **Disease Analysis**: Frequency chart of detected diseases
5. **Weather Widget**: Current conditions and agricultural metrics
6. **Profile Summary**: User statistics and achievements

## 🔧 Troubleshooting

### Common Issues:

#### "Failed to fetch" Errors:
- Ensure all three servers are running
- Check that ports 3000, 5000, and 8000 are not blocked
- Verify no other applications are using these ports

#### OTP Not Received:
- Check spam/junk folder
- Verify Gmail App Password is correct (16 characters, no spaces)
- Ensure "Less secure app access" is disabled (use App Password instead)
- Check console logs for email sending errors

#### Dashboard Shows No Data:
- Perform at least one crop detection via /detect page
- Check browser console for API errors
- Verify FastAPI backend is running on port 8000
- Try refreshing the dashboard

#### Weather Data Not Loading:
- Check if OpenWeatherMap API key is configured
- Allow location access in browser
- Verify internet connection
- Check backend logs for weather API errors

### Port Issues:
If ports are in use, you can change them:
- Flask: Change `port=5000` in `app.py`
- FastAPI: Use different port with `--port XXXX`
- Next.js: Use `npm run dev -- -p XXXX`

## 🧪 Testing the System

### Quick Test Workflow:
1. **Register**: Go to /register, create account with real email
2. **Verify OTP**: Check email for OTP code
3. **Login**: Use credentials to access dashboard
4. **Detect**: Upload crop image via /detect page
5. **Dashboard**: View results and statistics
6. **Weather**: Check weather integration
7. **History**: Review past detections

### Sample Test Data:
- Use any crop/leaf images for testing
- The system supports: Tomato, Potato, Apple, Corn, etc.
- Try both healthy and diseased samples

## 📁 Project Structure
```
CropGuardAI-main/
├── backend/
│   ├── flask_backend/auth-backend/     # Authentication system
│   ├── api.py                          # FastAPI ML backend
│   ├── model/                          # ML models
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── dashboard/                  # Dashboard page
│   │   ├── detect/                     # Detection page
│   │   └── api/                        # API routes
│   ├── components/                     # React components
│   └── package.json
├── start-servers.bat                   # Automated startup
└── DASHBOARD_SETUP.md                  # This file
```

## 🚀 Production Deployment

For production deployment:
1. Use environment variables for all secrets
2. Set up proper database (PostgreSQL recommended)
3. Use production WSGI server (Gunicorn) for Flask
4. Use PM2 or similar for process management
5. Set up reverse proxy (Nginx)
6. Enable HTTPS/SSL certificates
7. Set up proper logging and monitoring

## 📞 Support

If you encounter issues:
1. Check server console logs for errors
2. Verify all prerequisites are installed
3. Ensure all servers are running on correct ports
4. Check browser developer tools for frontend errors
5. Verify email configuration for OTP functionality

## 🎉 Success Indicators

You know everything is working when:
- ✅ You can register with real email and receive OTP
- ✅ Dashboard shows your detection statistics
- ✅ Weather widget displays current conditions  
- ✅ Crop detection works and saves to history
- ✅ All quick action buttons navigate correctly
- ✅ Data persists between sessions

---

**Happy farming with AI! 🌱🤖**