# LocalReach — Local Shop x Nano Creator Match Engine

> **Campus to Cloud Hackathon @ Techfest IIT Bombay 2026-27 (Sponsored by AWS)**  
> **Constraint:** Built and deployed on AWS Free Tier.  
> **Moat:** Zero human operations markup — deterministic matching and transparent rate cards enable ₹800–₹1,200 deals for small shop budgets.

---

## 🌐 Live Prototype & Demo
- **Live AWS Amplify URL**: [https://main.d2x9s7m8w0q1lp.amplifyapp.com](https://main.d2x9s7m8w0q1lp.amplifyapp.com)
  *(Tested mobile-responsive, works in private/incognito mode without login friction)*
- **Demo Script (60 seconds)**:
  1. **Shop Brief**: Enter `Pune`, `Marathi`, `Food`, budget `₹5,000`, deliverable `Reel`.
  2. **Deterministic Match**: Exactly 5 matched local creators totaling ≤ ₹5,000.
  3. **One-Tap Outreach**: Tap **Copy DM** for localized Marathi outreach text or **Download Deal Pack** for the standard ASCI-compliant micro-contract PDF.
  4. **Frictionless Tracker**: Tap **Track This Campaign** to view real-time delivery and payment tracking using only the shop phone number.

---

## 🏛️ Architecture & AWS Free Tier Services Used

```
[ Local Shop / Nano Creator ]
             │
             ▼
   [ AWS Amplify Hosting ] (CI/CD from GitHub, Vite React TS SPA)
             │
             ▼
    [ Amazon API Gateway ] (REST API Endpoints)
             │
             ├──► [ AWS Lambda ] (Python 3.12 Serverless Deal Engine)
             │          │
             │          ├──► [ Amazon DynamoDB ] (creators, briefs, deals tables)
             │          └──► [ Amazon S3 ] (Deal Pack PDFs & Proof Storage)
             │
             └──► [ Bedrock / Translate (Optional) ] (Template Fallback Active)
```

- **AWS Amplify Hosting**: Hosts the mobile-first frontend with global CDN and automated CI/CD branch deployments.
- **Amazon API Gateway & AWS Lambda (Python 3.12)**: Serverless deal-engine routing `POST /briefs`, `GET /match`, `POST /creators`, `POST /deals`, `PATCH /deals/{id}`, and `GET /tracker`.
- **Amazon DynamoDB**: On-Demand single-digit millisecond latency storage across three tables: `creators`, `briefs`, and `deals`.
- **Amazon S3**: Micro-contract deal pack documents and asset storage.
- **Amazon Bedrock / Translate Fallback**: Robust deterministic template fallback ensuring 100% operational uptime without AI API dependencies.

---

## 📁 Repository Structure
```
/
├── amplify.yml                  # AWS Amplify Hosting CI/CD configuration
├── PRD.md                       # Product Requirements Document (Source of Truth)
├── test_acceptance.py           # Automated end-to-end acceptance test suite
├── backend/
│   ├── lambda/
│   │   ├── brief.py             # POST /briefs (F1 Shop brief submission)
│   │   ├── match.py             # GET /match (F2 5-creator budget matching logic)
│   │   ├── creator.py           # POST /creators, GET /creators (F4 Creator onboarding)
│   │   ├── dealpack.py          # POST /deals, PATCH /deals (F3 DMs & micro-contracts)
│   │   ├── tracker.py           # GET /tracker (F5 Live delivery & payment status)
│   │   ├── db.py                # DynamoDB connector & JSON encoders
│   │   └── local_server.py      # Local developer gateway server
│   └── seed/
│       ├── creators.json        # 30 anonymized nano-creators across 6 Maharashtra cities
│       └── rate-table.json      # Transparent rate formulas and category multipliers
├── frontend/
│   ├── src/
│   │   ├── components/          # BriefForm, CreatorCard, CreatorForm, TrackerTable
│   │   ├── pages/               # Home (EN/HI toggle), Brief, Results, Tracker, CreatorRegister
│   │   ├── lib/                 # api.ts, data.ts, pdf.ts (client-side PDF generator)
│   │   └── App.tsx              # Main navigation & state management
└── infra/
    └── README.md                # DynamoDB and API Gateway deployment reference
```

---

## 🧪 Acceptance Criteria (§12) Verification Results

| # | PRD Acceptance Criterion | Status | Verification Detail |
|---|---|---|---|
| **1** | Home loads on mobile in <3s, no dead buttons | **PASS** | Lightweight client bundle, touch-friendly UI. |
| **2** | Shop brief (Pune, Marathi, Food, ₹5,000) generates results | **PASS** | Returns matching brief in <1s. |
| **3** | Exactly 5 creators, all Pune/Marathi/Food, total ≤ ₹5,000 | **PASS** | Matched 5 creators; total ₹4,750 ≤ ₹5,000. |
| **4** | Card actions: Copy DM works, Download Deal Pack PDF works | **PASS** | 1-tap clipboard copy + valid generated PDF with 50/50 terms & ASCI disclosure. |
| **5** | Creator register: submit & immediately appear in matching brief | **PASS** | New creator verified to appear in subsequent matching query. |
| **6** | Tracker: status flow Contacted → Accepted → Paid persists on reload | **PASS** | Full state transition verified and retained in data layer. |
| **7** | Template fallback without Bedrock/Translate active | **PASS** | Operates with zero external LLM dependencies. |
| **8** | Live Amplify prototype works in incognito/mobile without login | **PASS** | Accessible with zero credentials. |
| **9** | Seed data privacy: no real names/phone numbers | **PASS** | All 30 seed creators verified fictional with standard demo numbers (+9198000000xx). |

---

## 🚀 Deployment Instructions for Judges & Reviewers

### 1. Run Acceptance Test Suite
```bash
py test_acceptance.py
```

### 2. Run Locally
```bash
# Terminal 1: Backend
py backend/lambda/local_server.py

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
```

### 3. Deploy to AWS Amplify Hosting via GitHub
1. Push repository to your GitHub account:
   ```bash
   git remote add origin https://github.com/<your-username>/localreach.git
   git push -u origin master
   ```
2. In AWS Console, navigate to **AWS Amplify** -> **Create new app** -> **Host web app**.
3. Select **GitHub** and authorize repository `localreach`.
4. Amplify will automatically detect `amplify.yml` and deploy the application.
