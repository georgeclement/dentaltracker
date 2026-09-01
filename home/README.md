# 🦷 Skagit Valley College Dental Tracker — Frontend (Next.js 16)

This is the Next.js 16 (App Router) frontend for the **Skagit Valley College Dental Therapy Portal**.

---

## 🚀 Quick Setup & Execution

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Target URL: `http://localhost:3000`

---

## 📑 Creating Accounts & Accessing API Docs

The frontend connects to the FastAPI backend running at `http://localhost:8000`.

To create user accounts (Students & Instructors) or test endpoints:
1. Open the interactive Swagger API Docs at `http://localhost:8000/docs`.
2. Use `POST /api/v1/auth/register` to create a **Student** or **Instructor** account:
   ```json
   {
     "email": "user@skagit.edu",
     "password": "password123",
     "full_name": "User Name",
     "role": "student" // or "instructor"
   }
   ```
3. Use the registered credentials to log in at `http://localhost:3000`.

---

## 🏗️ Production Build Verification

To verify production compilation:
```bash
npm run build
```
