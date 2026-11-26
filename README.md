# LocalReach — Local Shop x Nano Creator Match Engine

> **Campus to Cloud Hackathon @ Techfest IIT Bombay 2026-27 (Sponsored by AWS)**  
> **Constraint:** Built and deployed on AWS Free Tier.

---

## Overview
Influencer marketing in India has a floor — agencies and marketplaces need deals above ₹50,000–₹1,00,000 to justify manual ops. Below that floor, millions of local retail shops and 27+ lakh non-metro nano/micro creators (1k–10k followers) are completely unserved.

**LocalReach** is a deterministic zero-marginal-cost deal engine:
- Shop describes a campaign in 1 minute (city, language, category, budget).
- Engine deterministically matches 5 local creators within budget (no negotiation, transparent rate table).
- Ready-to-send regional DMs and standard deal agreements (Day 2).
- Tracker with status updates without login friction.

---

## Tech Stack & AWS Architecture
- **Frontend**: React (Vite) + TypeScript on **AWS Amplify Hosting**.
- **API**: **Amazon API Gateway** (REST API).
- **Compute**: **AWS Lambda** (Python 3.12).
- **Database**: **Amazon DynamoDB** (On-Demand / Free Tier).
- **Storage**: **Amazon S3** (Deal packs & receipts).
- **AI/LLM**: Amazon Bedrock (Optional DM tone rewrite with fallback).

---

## Repository Structure
```
/ (repo root)
  README.md
  amplify.yml
  frontend/
    package.json
    vite.config.ts
    src/
      App.tsx
      pages/ Home.tsx, Brief.tsx, Results.tsx, CreatorRegister.tsx
      components/ CreatorCard.tsx, BriefForm.tsx, CreatorForm.tsx
      lib/ api.ts, data.ts
  backend/
    lambda/
      brief.py
      creator.py
      match.py
      db.py
      local_server.py
    seed/
      creators.json
      rate-table.json
    seed_dynamo.py
  infra/
    README.md
```

---

## Day 1 Scope Completed
1. **Repository Structure**: Scaffolding per §8.
2. **Seed Data**: 30 nano creators across 6 cities (`Indore`, `Coimbatore`, `Guwahati`, `Nagpur`, `Jaipur`, `Lucknow`) in [creators.json](file:///c:/Users/Dell/OneDrive/Desktop/localreach/backend/seed/creators.json) and transparent tier pricing in [rate-table.json](file:///c:/Users/Dell/OneDrive/Desktop/localreach/backend/seed/rate-table.json).
3. **DynamoDB Schema**: Definition & provisioning scripts for `creators`, `briefs`, and `deals` tables in [infra/README.md](file:///c:/Users/Dell/OneDrive/Desktop/localreach/infra/README.md) and [backend/seed_dynamo.py](file:///c:/Users/Dell/OneDrive/Desktop/localreach/backend/seed_dynamo.py).
4. **AWS Lambda Endpoints**:
   - `POST /briefs` — Shop brief creation & validation.
   - `GET /match?brief_id=...` — 5-creator deterministic budget match engine with tier relaxation.
   - `POST /creators` — 1-minute creator registration.
   - `GET /creators` — Creator directory querying.
5. **Frontend UI**:
   - **Home / Hero**: Dual entry ([I am a shop] & [I am a creator]), English/Hindi toggle, seeded trust note.
   - **Shop Brief**: City, language, category, deliverable, and budget selection.
   - **Match Results**: 5 matched creators with match reasons, follower counts, engagement %, transparent rates, and budget totals.
   - **Creator Register**: Instant registration putting creators directly into live matches.
6. **Amplify Hosting Config**: [amplify.yml](file:///c:/Users/Dell/OneDrive/Desktop/localreach/amplify.yml) build specification.

---

## Local Development & Testing

### 1. Run Backend Lambda Test Server
```bash
py backend/lambda/local_server.py
```

### 2. Run Frontend
```bash
cd frontend
npm run dev
```

### 3. Build Frontend for AWS Amplify
```bash
cd frontend
npm run build
```
