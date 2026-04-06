require('dotenv').config();
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');

async function testCompleteUpload() {
    console.log("🚀 CLOUDSHARE ULTIMATE UPLOAD TEST");
    console.log("---------------------------------------");

    try {
        // 1. Test S3
        console.log("⏳ 1. Attempting to physically push a tiny txt file into S3...");
        const s3 = new S3Client({
            region: process.env.AWS_REGION,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
            }
        });

        await s3.send(new PutObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME,
            Key: "cloudshare-diagnostic-test.txt",
            Body: Buffer.from("If you can read this, your AWS S3 is working perfectly!"),
            ContentType: "text/plain"
        }));
        console.log("✅ S3 UPLOAD WAS 100% SUCCESSFUL!");

        // 2. Test DynamoDB
        console.log("\n⏳ 2. Attempting to write dummy metadata into DynamoDB...");
        const dbClient = DynamoDBDocumentClient.from(new DynamoDBClient({
            region: process.env.AWS_REGION,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
            }
        }));

        await dbClient.send(new PutCommand({
            TableName: process.env.DYNAMODB_TABLE,
            Item: {
                id: "test-id-12345",
                originalName: "cloudshare-diagnostic-test.txt",
                size: 777,
                category: "other",
                uploadedAt: new Date().toISOString()
            }
        }));
        console.log("✅ DYNAMODB WRITE WAS 100% SUCCESSFUL!");

        console.log("\n🎉 CONGRATULATIONS! YOUR AWS IS FLAWLESS.");
        console.log("If this script succeeds, but the web UI still fails, it means your terminal just has stale .env data in memory!");

    } catch (err) {
        console.error("\n❌ UPLOAD FAILED! Here is the precise reason:");
        console.error("=========================================");
        console.error("ERROR NAME:", err.name);
        console.error("ERROR MESSAGE:", err.message);
        console.error("=========================================");
        
        if (err.name === 'IllegalLocationConstraintException') {
            console.error("💡 FIX: The region in your .env doesn't match the bucket region.");
        }
    }
}

testCompleteUpload();
