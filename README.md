# 🦷 Skagit Valley College Dental Therapy Portal

> **RFP #2026-110 Compliant Assessment & Accreditation Platform**  
> Decoupled Architecture: **Next.js 16 (React 19) + FastAPI 2.0 + PostgreSQL (Supabase / SQLite)**

---

## 📋 Overview

The **Skagit Valley College (SVC) Dental Therapy Tracker** is an enterprise-grade clinical log, competency tracking, and accreditation reporting portal designed to meet CODA (Commission on Dental Accreditation) Standard 2-8 guidelines.

### Core System Features
- 🔐 **Authentic Role-Based Access Control (RBAC)**: Role permissions (**Student** and **Instructor**) protected by `@require_roles` FastAPI dependencies.
- 🩺 **Clinical & Preclinical Encounter Ledger**: Real-time logging of patient procedures and typodont simulation lab hours.
- 🏆 **Entrustable Professional Activities (EPAs)**: Competency tracking across CODA domains with Dreyfus 1–5 level scoring.
- 📐 **Statistical Inter-rater Calibration Engine**: Live calculation of **Cohen’s Kappa ($\kappa$)** coefficient measuring agreement between student self-evaluations and faculty grades.
- 📁 **CODA Audit & CSV Export Engine**: Automated accreditation report generation and instant browser CSV downloads.

---

## 🛠️ Project Structure

```
Skagit-Valley/
├── api/                       # FastAPI Modular REST Backend
│   ├── app/
│   │   ├── core/              # Security, Database Engine, RBAC Dependencies
│   │   ├── models/            # SQLAlchemy Models (User, Encounter, Competency)
│   │   └── modules/           # Feature Modules (auth, users, encounters, competencies, calibration, reports)
│   │       ├── auth/          # Registration, Login & JWT Token Issuance
│   │       ├── users/         # User Profiles & RBAC
│   │       ├── encounters/    # Clinical Ledger & Faculty Evaluation
│   │       ├── competencies/  # EPAs & Remediation Coaching Plans
│   │       ├── calibration/   # Cohen's Kappa Statistical Engine
│   │       └── reports/       # CODA Accreditation & CSV Exports
│   └── requirements.txt       # Backend Dependencies
│
└── home/                      # Next.js App Router Frontend
    ├── src/
    │   ├── app/               # Main Dashboard Router Page
    │   ├── components/        # UI Components & Workflow Modals
    │   └── lib/
    │       └── api-client.ts  # Centralized REST Client with Bearer Auth Header
    └── package.json           # Frontend Dependencies
```

---

## ⚙️ Full Installation & Environment Setup

### 1. Backend Setup (FastAPI & Python Virtual Environment)

Open Terminal 1: In vscode View->terminal or (Ctrl + `)
```bash
# Navigate to the API directory
cd api
# 0. Rename .env.sample to .env and update database credentials
# On Windows:
ren env.sample .env
# On macOS/Linux:
mv .env.local .env 

# 1. Create a Python Virtual Environment only first time
python -m venv venv

# 2. Activate Virtual Environment (need to activate whenever stating the application)
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
# source venv/bin/activate

# 3. Install Required Dependencies
pip install -r requirements.txt

# 4. Start Uvicorn Development Server
uvicorn app.main:app --reload --port 8000
```

> 📍 **Backend Server**: `http://localhost:8000`  
> 📑 **Interactive Swagger API Docs**: `http://localhost:8000/docs`

---

### 2. Frontend Setup (Next.js & NPM)

Open Terminal 2: check + symbole in terminal header
```bash
# Navigate to the Frontend directory
cd home

# 1. Install Node Dependencies(Only once)
npm install

# 2. Start Next.js Development Server (everytime whenever needs to start)
npm run dev
```

> 📍 **Frontend Application**: `http://localhost:3000`

---

## 📑 Accessing Swagger UI & Creating Accounts

Manage users, test endpoints, and generate JWT tokens directly using the interactive Swagger UI.

### Step 1: Open Swagger UI
Navigate to `http://localhost:8000/docs` in your browser.

### Step 2: Register Accounts (`POST /api/v1/auth/register`)
Expand `POST /api/v1/auth/register` and click **Try it out**.

#### Create a Student Account:
```json
{
  "email": "student@skagit.edu",
  "password": "password123",
  "full_name": "Student Cohort 3",
  "role": "student"
}
```
##### By default 5 students are created for 2 batches
student1@skagit.edu, student2@skagit.edu, student3@skagit.edu for batch1(Cohort 3-A)
student4@skagit.edu, student5@skagit.edu for batch2(Cohort 3-B)
password for all users is password123
This is for faculty to create test for students of same semester and same branch 
Associating students dynamically is pending so we will update again.

#### Create an Instructor / Faculty Account:
```json
{
  "email": "instructor@skagit.edu",
  "password": "password123",
  "full_name": "Faculty Evaluator",
  "role": "instructor"
}
```

### Step 3: Authorize Swagger Requests (Optional)
Click **Authorize** at top right of Swagger UI, enter your registered credentials or Bearer token to test role-protected API endpoints directly.

---

## 🧪 End-to-End (E2E) Testing Walkthrough

Follow these step-by-step instructions to test the complete user workflow for both **Student** and **Instructor / Faculty** roles.

---

### 🎓 TEST FLOW 1: Student Role Journey

#### Step 1: Student Login
1. Navigate to `http://localhost:3000` in your browser.
2. Select **Student Portal** on the login screen.
3. Submit your registered student credentials (e.g. `student@skagit.edu` / `password123`).
4. Click **Access Portal**.
5. *Verification*: You are redirected to the Dashboard Overview. The Top Header displays the student badge (`Student Cohort 3`).

#### Step 2: Log a Clinical Patient Encounter
1. On the Overview tab or Sidebar, click **+ Log Patient Encounter**.
2. Complete the form:
   - **Site**: *Swinomish Dental Clinic*
   - **Procedure Code**: *D2140 - Amalgam 1 Surface*
   - **Self-Evaluation Score**: *4 (Proficient)*
   - **Reflection**: *Patient comfortable. Prepped cavity margin cleanly under rubber dam isolation.*
3. Click **Log Encounter Entry**.
4. *Verification*: A new entry appears in the ledger with status **Pending Calibration** and faculty rating **Pending Review**.

#### Step 3: Log a Preclinical Simulation Lab Session
1. Click **Log Sim Lab** in the top action bar or encounter view.
2. Select procedure details:
   - **Procedure**: *D7140 - Extraction Coronal Tooth*
   - **Sim Lab Station**: *SVC Simulation Laboratory Station 4*
   - **Duration**: *60 mins*
3. Click **Log Sim Lab Session**.
4. *Verification*: The lab session is added to your ledger with typodont status.

#### Step 4: Track EPA Competency Progression
1. Click **EPA & Competencies** in the left navigation sidebar.
2. Review your Dreyfus ratings across **Domain 1 (Prevention)**, **Domain 2 (Restorative)**, and **Domain 3 (Surgical)**.
3. *Verification*: Notice that students cannot see admin rule creation buttons, enforcing RBAC security.

---

### 👨‍🏫 TEST FLOW 2: Instructor / Faculty Role Journey

#### Step 1: Switch to Instructor Role & Login
1. Click **Log Out** at the bottom of the left sidebar.
2. Select **Faculty Portal** on the login screen.
3. Submit your registered instructor credentials (e.g. `instructor@skagit.edu` / `password123`).
4. Click **Access Portal**.
5. *Verification*: Top header updates to **Faculty Evaluator** and reveals faculty-only action controls.

#### Step 2: Grade & Debrief a Student Encounter
1. On the encounter table, locate any student entry and click **Grade** or **Details**.
2. In the **Faculty Evaluation Modal**:
   - Select **Official Faculty Rating**: *4 (Proficient)*
   - Select **CODA Criterion**: *Acceptable Standard*
   - Enter **Faculty Feedback**: *Great cavity prep ergonomics. Ensure matrix band is tightened on mesial surface.*
3. Click **Submit Faculty Grade**.
4. *Verification*: The encounter status changes to **Approved**, updating the student rating alongside the faculty grade.

#### Step 3: Issue a Student Remediation Coaching Plan
1. Navigate to **EPA & Competencies** tab in the sidebar.
2. Click **+ Issue Coaching Plan** (Faculty Only).
3. Fill out the coaching mandate:
   - **Target Student**: Select target student
   - **Focus EPA**: *EPA-1.1 - Class I & II Amalgam Restorations*
   - **Remediation Action**: *Achieve 'Competent' rating on 3 consecutive typodont simulations before clinic shift.*
4. Click **Issue Coaching Plan**.
5. *Verification*: The remediation plan is logged and displayed in the **Active Remediation Coaching Plans** section.

#### Step 4: Define a Custom EPA Rule & Rubric
1. Click **+ Add / Edit EPA Rule** (Faculty Only).
2. Enter new rubric specifications:
   - **Domain**: *Domain 2: Direct Restorative Care*
   - **EPA Code**: *EPA 2.4*
   - **Title**: *Complex Multi-Surface Restoration*
   - **Rubric**: *Clean prep margins, tight matrix band isolation, contact verification.*
3. Click **Save EPA Standard**.
4. *Verification*: The new competency rule is registered dynamically in PostgreSQL without needing code changes.

#### Step 5: Review Live Cohen's Kappa ($\kappa$) Inter-rater Calibration
1. Navigate to **Inter-rater Calibration** tab in the sidebar.
2. Review the statistical **Cohen's Kappa ($\kappa = 1.0$)** calculation comparing student self-evaluations against faculty grades.
3. Review the procedure variance matrix for high-reliability feedback.

#### Step 6: Export CODA Accreditation CSV Audit Report
1. Navigate to **CODA Accreditation Reports** tab in the sidebar.
2. Locate **CODA Accreditation Standard 2-8 Compliance Summary**.
3. Click **Export CSV**.
4. *Verification*: The browser automatically downloads the formatted CSV audit file (`coda_accreditation_standard_2-8_compliance_summary_export.csv`).

---

## 🔒 Role-Based Security (RBAC)

FastAPI endpoints are protected by role dependencies:
```python
# app/core/dependencies.py
require_instructor = require_roles(UserRole.INSTRUCTOR)
require_student = require_roles(UserRole.STUDENT)
```
If a student attempts to call an instructor-only endpoint (such as issuing coaching plans or creating EPA rules), the API responds with:
`HTTP 403 Forbidden: "You are not permitted to access this resource. Required role: INSTRUCTOR"`

---

## 📜 Accreditation Compliance

- **CODA Standard 2-8**: Clinical encounter tracking, procedure diversity, and competency rubrics.
- **Inter-rater Calibration Engine**: Statistically validated inter-observer reliability ($\kappa$).
- **Section 508 & FERPA Compliant**: Anonymized data structures and accessible UI components.
