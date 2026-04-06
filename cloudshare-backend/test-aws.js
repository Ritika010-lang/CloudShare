require('dotenv').config();
const { S3Client, ListBucketsCommand, HeadBucketCommand } = require('@aws-sdk/client-s3');
const { DynamoDBClient, ListTablesCommand } = require('@aws-sdk/client-dynamodb');

async function debugAWS() {
    console.log("=====================================");
    console.log("🔍 CLOUDSHARE AWS DIAGNOSTIC TOOL");
    console.log("=====================================\n");
    
    // 1. CHECKS
    if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
        console.log("❌ Missing Access Keys in .env file!");
        return;
    }

    try {
        console.log("⏳ [1/3] Testing AWS IAM Access Keys...");
        const s3 = new S3Client({
            region: process.env.AWS_REGION,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
            }
        });
        const bucketList = await s3.send(new ListBucketsCommand({}));
        console.log("✅ IAM Access Keys are VALID and Working.");
        console.log("👉 I found these buckets in your account:");
        bucketList.Buckets.forEach(b => console.log(`   - ${b.Name}`));

        console.log("\n⏳ [2/3] Checking S3 Bucket Name:", process.env.S3_BUCKET_NAME);
        const exists = bucketList.Buckets.find(b => b.Name === process.env.S3_BUCKET_NAME);
        if (exists) {
            console.log("✅ S3 Bucket name matches perfectly!");
        } else {
            console.log("❌ OH NO! The bucket '" + process.env.S3_BUCKET_NAME + "' was NOT found in your list above.");
            console.log("   --> Please copy the EXACT bucket name from the list above into your .env file!");
        }

        console.log("\n⏳ [3/3] Testing DynamoDB Connection...");
        const dynamo = new DynamoDBClient({
            region: process.env.AWS_REGION,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
            }
        });
        await dynamo.send(new ListTablesCommand({}));
        console.log("✅ DynamoDB Connection successful.");
        
        console.log("\n🎉 ALL AWS SERVICES ARE CONNECTED PERFECTLY!");

    } catch (err) {
        console.log("\n❌ AWS ERROR CAUGHT:");
        console.log("=====================================");
        console.log("ERROR NAME:", err.name);
        console.log("REASON:", err.message);
        console.log("=====================================\n");

        if (err.name === 'AccessDenied') {
            console.log("💡 FIX: Your IAM User does not have 'AmazonS3FullAccess' or 'AmazonDynamoDBFullAccess' attached, or the secret key is wrong.");
        } else if (err.name === 'InvalidAccessKeyId') {
            console.log("💡 FIX: The AWS_ACCESS_KEY_ID in your .env file is copy/pasted incorrectly.");
        } else if (err.name === 'SignatureDoesNotMatch') {
            console.log("💡 FIX: The AWS_SECRET_ACCESS_KEY in your .env file is copy/pasted incorrectly.");
        } else if (err.name === 'NotFound' || err.name === 'NoSuchBucket') {
            console.log("💡 FIX: Your bucket name '" + process.env.S3_BUCKET_NAME + "' in your .env file does NOT EXIST exactly like that in AWS S3.");
        } else if (err.name === 'BadRequest' || err.message.includes('Region')) {
            console.log("💡 FIX: The region '" + process.env.AWS_REGION + "' in your .env does not match where you created your bucket.");
        }
    }
}

debugAWS();
