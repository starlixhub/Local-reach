"""
Utility for DynamoDB connections and response formatting across Lambda functions.
Includes local fallback store if DynamoDB is unavailable or running locally.
"""
import json
import os
import decimal

# Helper to handle DynamoDB Decimal serialization
class DecimalEncoder(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, decimal.Decimal):
            return float(o) if o % 1 > 0 else int(o)
        return super(DecimalEncoder, self).default(o)

def response(status_code: int, body: any):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
            "Access-Control-Allow-Methods": "OPTIONS,GET,POST,PUT,PATCH,DELETE"
        },
        "body": json.dumps(body, cls=DecimalEncoder)
    }

def get_dynamo_resource():
    try:
        import boto3
        region = os.environ.get("AWS_REGION", "ap-south-1")
        return boto3.resource("dynamodb", region_name=region)
    except Exception:
        return None
