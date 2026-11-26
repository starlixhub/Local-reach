"""
Script to create DynamoDB tables and seed creators into AWS DynamoDB.
Uses boto3 with standard AWS credentials if configured.
"""
import boto3
import json
import os
import sys

def seed():
    region = os.environ.get("AWS_REGION", "ap-south-1")
    dynamodb = boto3.resource("dynamodb", region_name=region)
    client = boto3.client("dynamodb", region_name=region)

    tables_to_create = [
        {
            "TableName": "creators",
            "KeySchema": [{"AttributeName": "creator_id", "KeyType": "HASH"}],
            "AttributeDefinitions": [{"AttributeName": "creator_id", "AttributeType": "S"}],
            "BillingMode": "PAY_PER_REQUEST"
        },
        {
            "TableName": "briefs",
            "KeySchema": [{"AttributeName": "brief_id", "KeyType": "HASH"}],
            "AttributeDefinitions": [{"AttributeName": "brief_id", "AttributeType": "S"}],
            "BillingMode": "PAY_PER_REQUEST"
        },
        {
            "TableName": "deals",
            "KeySchema": [{"AttributeName": "deal_id", "KeyType": "HASH"}],
            "AttributeDefinitions": [{"AttributeName": "deal_id", "AttributeType": "S"}],
            "BillingMode": "PAY_PER_REQUEST"
        }
    ]

    existing_tables = client.list_tables().get("TableNames", [])
    for t in tables_to_create:
        name = t["TableName"]
        if name not in existing_tables:
            print(f"Creating DynamoDB table: {name}...")
            client.create_table(**t)
            waiter = client.get_waiter("table_exists")
            waiter.wait(TableName=name)
            print(f"Table {name} created successfully.")
        else:
            print(f"Table {name} already exists.")

    # Seed creators
    seed_file = os.path.join(os.path.dirname(__file__), "seed", "creators.json")
    with open(seed_file, "r", encoding="utf-8") as f:
        creators = json.load(f)

    creators_table = dynamodb.Table("creators")
    with creators_table.batch_writer() as batch:
        for c in creators:
            batch.put_item(Item=c)
    print(f"Successfully seeded {len(creators)} creators into 'creators' DynamoDB table.")

if __name__ == "__main__":
    try:
        seed()
    except Exception as e:
        print(f"DynamoDB setup note: {e}")
        print("Note: To run against real AWS, configure AWS credentials via ~/.aws/credentials or environment variables.")
