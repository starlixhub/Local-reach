Local Shop x Nano Creator Match — Project Requirements Document (PRD)
1. Project identity
Project name: LocalReach Hackathon: Campus to Cloud Hackathon, sponsored by AWS at Techfest IIT Bombay 2026-27 Team size: 1-4 students, 18+, India Deadline: Registration + Round 1 submission — 30 Nov 2026, 11:59 PM IST Finals: Top 35 teams, Demo Day at IIT Bombay, 17 Dec 2026 — 3-minute live demo + 2-minute Q&A Prize pool: Rs 1,50,000 for top 3 Constraint: Must be built and deployed on AWS Free Tier. Round 1 needs: deployed AWS prototype + idea brief + build summary + code repository + demo video under 3 minutes. Build time target: 2 days Scoring (user-provided rubric): 30% Bharat Impact, 25% Working AWS Build, 25% Innovation, 20% Demo & Storytelling Build tool: Antigravity (Google Antigravity agent-first IDE). This document is the single source of truth. Do not invent features outside this document without asking.
2. Problem statement
Influencer marketing in India has a floor — and millions of shops fall below it.
Every existing platform — agencies, Reelax, big-brand creator marketplaces — needs a minimum ticket size of Rs 50,000–1,00,000+ to make manual matching, negotiation and ops worth their time. Below that floor, there is no system. Just WhatsApp groups, guesswork, and a shop owner typing "Instagram influencer Indore" into Google and finding nothing useful.
Meanwhile: 66% of India's ~4.12 million creators are outside metros. Over 80% of them are nano/micro (1k–100k followers). ~85% of non-metro creators complete zero paid brand deal in a year — not because they lack audience, but because no system connects a Rs 5,000 shop budget to a Rs 800-per-Reel creator rate, in the shop's own city and language.
This is a classic two-sided cold-start failure: shops don't know fair rates or who's local, creators don't know which shops want them, and the gap between the two never closes because no middleman profits from Rs 5,000 deals.
Core insight: the problem isn't matching — it's that nobody has made sub-Rs-10,000 influencer marketing operationally cheap enough to run without a human in the loop.
3. Solution
LocalReach removes the Rs 10,000 floor by making the entire deal — match, rate, pitch, contract — fully automated and deterministic, so zero human ops cost sits between a Rs 5,000 shop and 5 local creators.
Not a directory. Not a marketplace. A deal engine:
1.  Shop describes campaign in 1 minute (city, language, category, budget).
2.  Engine matches 5 creators deterministically — same city/language/category first, relaxed fallback rules if thin — ranked by engagement, priced by a transparent rate table (no negotiation needed, no information asymmetry).
3.  Engine auto-generates the DM, the deal pack (terms, usage rights, ASCI disclosure), ready to send in one tap.
4.  Shop tracks status (contacted → accepted → posted → paid) without a dashboard or login — just a phone number.
Why incumbents can't just copy this: their business model needs commission on big deals. LocalReach needs zero marginal cost per deal — deterministic matching + templated deals mean a Rs 800 Reel campaign costs the platform nothing to run. That's the moat, not the matching algorithm.
One-line pitch for judges: "Reelax serves brands with lakhs to spend. We serve the other 99% of Indian shops — the ones with Rs 5,000 and no agency that'll pick up their call."
4. Users
4.1 Local shop owner (primary user)
• Runs a small shop: food, fashion, local services, education, grocery, salon, etc.
• Budget: Rs 2,000 / Rs 5,000 / Rs 10,000 total for a campaign.
• Language: Hindi / Tamil / Marathi / Bengali / Kannada / Telugu / English / Hinglish.
• Phone-first, low-end Android, low data. No agency experience.
• Wants: 5 creators, fast, no negotiation, no paperwork.
4.2 Nano creator (secondary user)
• 1,000–10,000 followers on Instagram / YouTube.
• From a Tier-2 / Tier-3 city, creates in a regional language.
• Wants paid work, not barter only. Wants clear deliverables, date, payment terms.
• Registers in 1 minute: city, language, category, followers, engagement, rate.
4.3 Judge (demo user)
• Needs to understand the product in 60 seconds, see a live match, and believe it is different from big-brand creator platforms.
5. Goals and non-goals
Goals (MVP must do all of these)
• A shop can create a brief in under 1 minute.
• A shop gets 5 matched creators, with total cost inside budget.
• A shop can send a ready DM + deal pack to each creator in one tap.
• A creator can register in under 1 minute and appear in future matches.
• A shop can track who accepted, who posted, who is paid, who is pending, with a proof link.
Non-goals (do NOT build in MVP)
• No payment processing. No UPI / gateway integration. Payment is offline (UPI / bank), tracked only.
• No real Instagram / YouTube API integration. Followers / engagement are self-reported + seeded, clearly labelled as such.
• No chat / messaging inside the app. DM is copied / opened in WhatsApp / Instagram.
• No AI video generation, no dubbing, no editing.
• No admin panel, no agency dashboard, no brand dashboard for big brands.
• No login with Google / OTP in MVP. Use a simple name + phone + city, stored in DynamoDB. Do not add auth complexity.
6. Core features — MVP (F1–F5)
F1. Shop brief — 1 minute
Fields: Shop name, City (dropdown), Language (dropdown), Product / category (dropdown), Budget total (radio Rs 2,000 / 5,000 / 10,000 or custom), What you want (Reel / Story / WhatsApp video), Date needed by, One-line offer (optional), Contact phone/WhatsApp. Validation: city + language + category + budget required, budget >= Rs 2,000. On submit: save to DynamoDB, go to Match Results — no reload.
F2. Match in seconds
Input: brief (city, language, category, budget). Output: exactly 5 creators, ranked, with name, handle, city, language, category, followers, engagement %, rate per deliverable, total (<= budget), and a one-line match reason.
Matching rules (deterministic, no ML): filter exact city+language+category first; relax in order — (a) same city+language any category, (b) same language+category nearby city same state, (c) same language any city. Label each "Exact match" / "Nearby match". Sort by engagement desc, then followers asc.
Rate calculation (seeded, deterministic): base rate by follower tier × engagement multiplier × category multiplier — no Bedrock call for pricing. If total > budget, drop most expensive creator and replace with next cheapest until it fits or only 3 remain ("3 creators fit your Rs 5,000 budget").
Empty state: 0 matches even after relaxing → "No creators yet in [city]/[language]. Be the first shop to invite creators — share this link."
F3. Ready DM + deal pack — one tap
Per matched creator: a copyable DM (brief language + English) and a one-page deal pack (shop + creator + deliverable + date + amount + 50/50 payment terms + usage rights + ASCI disclosure + red-flag check). Buttons: Copy DM, Copy WhatsApp, Download deal pack PDF, Mark contacted.
Bedrock (optional, cached): only to rewrite DM tone/language; must have a template fallback — app works without Bedrock.
F4. Creator register — 1 minute
Fields: Name, handle, phone (optional), city, language, category, platform, followers, engagement rate %, rate per Reel (optional), one-line bio. Followers must be 1,000–100,000. On submit: save, show "You're live!" + share link.
F5. Tracker
Per brief (by phone number, no login): Creator, Deliverable, Rate, Status (Contacted → Accepted → Posted → Paid), Proof link, Paid? Summary: Total budget, Spent, Paid, Pending, Posted count. Persists in DynamoDB.
7. Screens (UI)
Mobile-first single-page React app, 4 screens + home hero.
• Home / Hero: Headline "Find 5 local creators for your shop. In your language. In your budget." Subline "No agency. No big-brand price. Rs 5,000, 5 creators, 1 city." Two buttons: [I am a shop] [I am a creator]. Trust line about seeded data. Language toggle English/Hindi.
• Shop Brief (F1)
• Match Results (F2 + F3)
• Creator Register (F4)
• Tracker (F5)
Design: mobile-first, low-end Android friendly, deep green (#14532d) + amber (#f59e0b) accent, white background, system font stack, no dead buttons.
8. Tech stack and AWS architecture
Frontend: React (Vite) + TypeScript on AWS Amplify Hosting. All API calls through API Gateway.
Backend (serverless, Free Tier):
• AWS Amplify Hosting — frontend hosting + CI from GitHub
• Amazon API Gateway (REST)
• AWS Lambda (Python 3.12) — match, rate, DM template, deal pack logic
• Amazon DynamoDB — tables: creators, briefs, deals (on-demand billing)
• Amazon S3 — deal pack PDFs, presigned URL downloads
• Amazon Bedrock — optional, DM rewrite only, cached, template fallback
• Amazon Translate — optional, cached, regional DM text, same fallback rule
• Amazon CloudWatch — logs only
What NOT to use: No EC2, RDS, ECS. No Cognito. No Step Functions, no EventBridge in MVP.
Repo structure:
/ (repo root)
  README.md
  frontend/
    package.json
    vite.config.ts
    src/
      App.tsx
      pages/ Home.tsx, Brief.tsx, Results.tsx, CreatorRegister.tsx, Tracker.tsx
      components/ CreatorCard.tsx, BriefForm.tsx, CreatorForm.tsx, TrackerTable.tsx
      lib/ api.ts, data.ts
  backend/
    lambda/
      match.py
      brief.py
      creator.py
      dealpack.py
      tracker.py
    seed/
      creators.json
      rate-table.json
  infra/
    README.md
9. Seeded data
Cities (6): Indore (MP), Coimbatore (TN), Guwahati (Assam), Nagpur (MH), Jaipur (RJ), Lucknow (UP) Languages (7): Hindi, Tamil, Marathi, Bengali, Kannada, Telugu, English (Hinglish = tone, uses Hindi template) Categories (6): Food, Fashion, Local Services, Education, Grocery / Daily Needs, Salon / Beauty
Creators: seed at least 30 — 5 per city, all nano (1,000–10,000 followers), fictional demo names only (e.g. "Asha S. — @asha.eats.indore"). Include 5 food creators in Indore (Hindi) and 5 in Coimbatore (Tamil) so the demo brief always returns 5 exact matches. File: backend/seed/creators.json
Rate table (backend/seed/rate-table.json):
• Nano 1k–10k: Reel Rs 800–1,200; Story Rs 300–500
• Micro 10k–50k: Reel Rs 1,500–3,000; Story Rs 600–1,000
• Category multiplier: Food 1.0x, Fashion 1.1x, Education 1.2x, Local Services 1.0x, Grocery 0.9x, Salon 1.1x
• Engagement multiplier: <2% 0.9x, 2–4% 1.0x, >4% 1.2x
10. API endpoints (Lambda via API Gateway)
Method
Path
Input
Output
POST
/briefs
Brief form (F1)
brief_id, match_url
GET
/match?brief_id=...
—
5 creators, total, match labels
POST
/creators
Creator form (F4)
creator_id, confirmation
GET
/creators?city=...&language=...&category=...
—
creator list
POST
/deals
brief_id, creator_id
deal_id, dm_text, deal_pack_pdf_url (S3 presigned)
GET
/tracker?phone=...
—
briefs + deals + statuses
PATCH
/deals/{deal_id}
status, proof_link, paid
updated deal
Error handling: 400 for bad input with a clear message, 500 with "Something went wrong, try again." Never return a stack trace to the frontend.
11. Data model (DynamoDB)
creators: creator_id (PK), name, handle, phone (optional), city, language, category, platform, followers, engagement_rate, rate_reel, rate_story, bio, created_at, source ("seed" | "registered")
briefs: brief_id (PK), shop_name, city, language, category, budget, deliverable_type, date_needed, offer, phone, created_at, status ("active" | "closed")
deals: deal_id (PK), brief_id, creator_id, rate, deliverable, date, status ("contacted"|"accepted"|"posted"|"paid"), proof_link (optional), paid (boolean), dm_text, deal_pack_s3_key, created_at, updated_at
12. Acceptance criteria (MVP is done when all pass)
1.  Home loads on mobile in under 3 seconds, no dead buttons.
2.  Shop brief: fill city=Indore, language=Hindi, category=Food, budget=Rs 5,000, deliverable=Reel, submit — results in under 5 seconds.
3.  Match results: exactly 5 creators, all Indore/Hindi/Food or labelled "Nearby match", total <= Rs 5,000.
4.  Each creator card: Copy DM works, Download deal pack works (PDF has shop + creator + amount + terms).
5.  Creator register: submit, see confirmation, new creator appears in a fresh matching brief for the same city/language/category.
6.  Tracker: change status to Accepted, add proof link, mark Paid — reload, changes persist.
7.  App works without Bedrock/Translate (template fallback) — tested by disabling those calls.
8.  Live URL on Amplify works from a phone, no login required.
9.  No real creator names, no real phone numbers in seed data.
13. Demo script (60 seconds)
• 0–10s: "A sweet shop in Indore has Rs 5,000. No agency will take them. We will find 5 local creators in 10 seconds."
• 10–35s: Fill the brief live (Indore, Hindi, Food, Rs 5,000, Reel). Show 5 creators, total Rs 5,000, all Hindi, food, Indore.
• 35–55s: Tap Copy DM, show Hindi DM. Tap Download deal pack, show the PDF.
• 55–60s: "This is for 27 lakh non-metro creators and crores of local shops. Live URL: [paste URL]."
Q&A prep:
• "How is this different from Reelax?" → "Reelax is for big brands. This is for a Rs 5,000 local shop — zero marginal ops cost per deal."
• "Is your creator data real?" → "Seeded + self-registered for the demo, clearly labelled. Creators register themselves to go live."
14. Submission checklist (Round 1, 30 Nov 2026)
• Live URL (Amplify) — tested from a phone, incognito, no login
• Idea brief (1 page: problem, solution, users, Bharat impact)
• Build summary (AWS services used, architecture diagram, Free Tier note)
• Code repository (GitHub, public, README with deploy steps)
• Demo video under 3 minutes (screen record the §13 script, voiceover in Hindi/English, show live URL at the end)
• Honest caveat on slides/README: "Demo creator directory is seeded + self-registered, not a live verified database. Big platforms exist for big brands; this is for Rs 5,000 local budgets."
15. Risks and mitigation
Risk
Mitigation
Judges ask "Reelax already does this"
Lead with Rs 5,000 local shop + zero marginal ops cost, not big brands. Say it in the first 10 seconds.
Judges ask "Where do creators come from?"
Seeded + self-registered, clearly labelled. Show creator register screen live.
Match returns <5 creators
Relaxation rules in §6 F2, plus empty state. Test all 6 cities before submitting.
Bedrock cost / failure
Cache + template fallback. App must pass acceptance test #7.
Scope creep (payments, chat, Instagram API)
Do not build them. They are in §5 Non-goals.
16. 2-day build plan
• Day 1 morning: Repo + Amplify + DynamoDB tables + seed 30 creators.
• Day 1 afternoon: F1 brief + F2 match + F4 creator register (API + UI).
• Day 2 morning: F3 DM + deal pack PDF + F5 tracker.
• Day 2 afternoon: Polish, acceptance tests (§12), deploy, record demo video, write idea brief + build summary.
Document version: 2.0 — updated problem statement and solution. Source of truth for Antigravity build. If a feature is not in this document, do not build it in MVP.
