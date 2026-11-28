import subprocess
import json
import urllib.request
import time
import sys

app_id = "dyfqx7hwq0ehx"
branch = "main"
region = "ap-southeast-2"
profile = "localreach"

def run_aws(cmd):
    full_cmd = ["aws"] + cmd + ["--region", region, "--profile", profile]
    p = subprocess.run(full_cmd, capture_output=True, text=True)
    if p.returncode != 0:
        print(f"AWS Error ({p.returncode}): {p.stderr}")
    return p.stdout

# 1. Stop pending jobs
jobs_raw = run_aws(["amplify", "list-jobs", "--app-id", app_id, "--branch-name", branch])
try:
    jobs = json.loads(jobs_raw).get("jobSummaries", [])
    for j in jobs:
        if j.get("status") in ["PENDING", "RUNNING"]:
            print(f"Stopping job {j['jobId']}")
            run_aws(["amplify", "stop-job", "--app-id", app_id, "--branch-name", branch, "--job-id", j["jobId"]])
except Exception as e:
    print(f"Error parsing jobs: {e}")

# 2. Create deployment
print("Creating deployment...")
dep_raw = run_aws(["amplify", "create-deployment", "--app-id", app_id, "--branch-name", branch])
dep = json.loads(dep_raw)
job_id = dep["jobId"]
upload_url = dep["zipUploadUrl"]
print(f"Got Job ID {job_id}")

# 3. Upload dist.zip via urllib
print("Uploading dist.zip (64MB) to S3 presigned URL...")
with open("dist.zip", "rb") as f:
    data = f.read()

req = urllib.request.Request(upload_url, data=data, method="PUT")
req.add_header("Content-Type", "application/zip")
with urllib.request.urlopen(req) as response:
    print(f"Upload completed with HTTP status: {response.status}")

# 4. Start deployment
print("Starting deployment...")
start_raw = run_aws(["amplify", "start-deployment", "--app-id", app_id, "--branch-name", branch, "--job-id", job_id])
print(start_raw)

# 5. Monitor deployment status
print("Waiting for deployment to succeed...")
for _ in range(30):
    time.sleep(5)
    status_raw = run_aws(["amplify", "get-job", "--app-id", app_id, "--branch-name", branch, "--job-id", job_id])
    try:
        job_info = json.loads(status_raw).get("job", {})
        status = job_info.get("summary", {}).get("status")
        print(f"Status: {status}")
        if status == "SUCCEED":
            print(f"Deployment succeeded! Live URL: https://{branch}.{app_id}.amplifyapp.com")
            sys.exit(0)
        elif status in ["FAILED", "CANCELLED"]:
            print(f"Deployment ended with {status}")
            sys.exit(1)
    except Exception as e:
        print(f"Error reading job status: {e}")

