# LocalReach Infrastructure Setup & AWS Free Tier Deployment Guide

## Architecture Overview
- **Frontend**: Single Page Application built with React (Vite) + TypeScript. Hosted on **AWS Amplify Hosting**.
- **API**: **Amazon API Gateway** (REST API) routing to **AWS Lambda** (Python 3.12).
- **Database**: **Amazon DynamoDB** with On-Demand billing.
- **Storage**: **Amazon S3** for deal pack PDFs and receipts.

---

## 1. DynamoDB Tables (§11 Schema)

The tables below can be deployed via AWS Console or AWS CLI (`awslocal` or `aws dynamodb create-table`):

### Table: `creators`
- **Partition Key**: `creator_id` (String)
- **Billing Mode**: PAY_PER_REQUEST (On-Demand / Free Tier)
- **Attributes**: `name`, `handle`, `phone`, `city`, `language`, `category`, `platform`, `followers` (Number), `engagement_rate` (Number), `rate_reel` (Number), `rate_story` (Number), `bio`, `created_at`, `source` ("seed" | "registered")

```bash
aws dynamodb create-table \
  --table-name creators \
  --attribute-definitions AttributeName=creator_id,AttributeType=S \
  --key-schema AttributeName=creator_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

### Table: `briefs`
- **Partition Key**: `brief_id` (String)
- **Billing Mode**: PAY_PER_REQUEST (On-Demand / Free Tier)
- **Attributes**: `shop_name`, `city`, `language`, `category`, `budget` (Number), `deliverable_type`, `date_needed`, `offer`, `phone`, `created_at`, `status` ("active" | "closed")

```bash
aws dynamodb create-table \
  --table-name briefs \
  --attribute-definitions AttributeName=brief_id,AttributeType=S \
  --key-schema AttributeName=brief_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

### Table: `deals`
- **Partition Key**: `deal_id` (String)
- **Billing Mode**: PAY_PER_REQUEST (On-Demand / Free Tier)
- **Attributes**: `brief_id`, `creator_id`, `rate` (Number), `deliverable`, `date`, `status` ("contacted" | "accepted" | "posted" | "paid"), `proof_link`, `paid` (Boolean), `dm_text`, `deal_pack_s3_key`, `created_at`, `updated_at`

```bash
aws dynamodb create-table \
  --table-name deals \
  --attribute-definitions AttributeName=deal_id,AttributeType=S \
  --key-schema AttributeName=deal_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

---

## 2. API Gateway & Lambda Endpoints (§10)

| Method | Path | Target Lambda | Description |
|---|---|---|---|
| POST | `/briefs` | `backend/lambda/brief.py` | Create shop brief, returns `brief_id` and match target |
| GET | `/match?brief_id=...` | `backend/lambda/match.py` | Runs deterministic 5-creator match within budget |
| POST | `/creators` | `backend/lambda/creator.py` | Creator self-registration form (F4) |
| GET | `/creators?city=...&language=...&category=...` | `backend/lambda/creator.py` | Query creators list |
| POST | `/deals` | `backend/lambda/dealpack.py` | (Day 2) Create deal, DM text & S3 deal pack PDF |
| GET | `/tracker?phone=...` | `backend/lambda/tracker.py` | (Day 2) Retrieve briefs & deals for a shop phone |
| PATCH | `/deals/{deal_id}` | `backend/lambda/tracker.py` | (Day 2) Update deal status, proof link, paid |

---

## 3. Seed DynamoDB Data

To seed the initial 30 creators into DynamoDB:
```bash
py backend/seed_dynamo.py
```

---

## 4. AWS Amplify Hosting Deployment

1. Initialize git repository in root and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit for LocalReach"
   git remote add origin https://github.com/<your-username>/localreach.git
   git push -u origin master
   ```
2. Log in to [AWS Management Console](https://console.aws.amazon.com/amplify).
3. Choose **Host web app** -> **GitHub** -> select the `localreach` repository and branch `master`.
4. Set build settings (`amplify.yml` included in repo):
   - Base directory: `frontend/dist`
   - Build commands: `npm ci && npm run build`
5. Configure environment variables in Amplify:
   - `VITE_API_BASE_URL`: The deployed API Gateway invoke URL (e.g. `https://xyz.execute-api.ap-south-1.amazonaws.com/prod`)
6. Click **Save and Deploy**.
