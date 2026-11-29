# Udyog Saarthi – Production Deployment Guide

## 1. Environment Architecture

Udyog Saarthi is designed for zero-downtime, scalable deployment:
- **Backend API:** Node.js Express service running on Render, Railway, or AWS ECS.
- **Database:** Supabase Cloud PostgreSQL with automated connection pooling (`pgbouncer`).
- **AI Gateway:** Google Gemini 1.5 Flash API with server-side API key protection.
- **Mobile Application:** Expo Application Services (EAS) for iOS IPA and Android APK/AAB distribution.

---

## 2. Environment Variables

### Backend Configuration (`server/.env`)
```bash
PORT=5001
NODE_ENV=production

# Supabase PostgreSQL Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
DATABASE_URL=postgres://postgres.your-project-id:your-password@aws-0-ap-south-1.pooler.supabase.com:6543/postgres

# Google Gemini API
GEMINI_API_KEY=AIzaSyYourGeminiApiKeyHere
```

### Mobile Client Configuration (`.env`)
```bash
EXPO_PUBLIC_API_URL=https://api.udyogsaarthi.gov.in/api
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

---

## 3. Backend Deployment (Render / Railway / Docker)

### Option A: Deploying via Render (Recommended)
1. Link your GitHub repository to Render.
2. Select **Web Service** and choose `render.yaml` or set:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add the environment variables specified in Section 2.
4. Verify deployment health:
   ```bash
   curl https://your-service.onrender.com/api/health
   ```

### Option B: Deploying via Docker
```bash
cd server
docker build -t udyog-saarthi-backend .
docker run -p 5001:5001 --env-file .env udyog-saarthi-backend
```

---

## 4. Mobile Client Build (Expo EAS)

The mobile client is strictly built on **Expo SDK 58.0.0**.

### 1. Install EAS CLI:
```bash
npm install -g eas-cli
```

### 2. Configure EAS Project:
```bash
eas login
eas project:init
```

### 3. Build Production Android APK:
```bash
eas build --platform android --profile preview
```

### 4. Build iOS App Store Package:
```bash
eas build --platform ios --profile production
```
