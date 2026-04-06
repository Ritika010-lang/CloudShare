require('dotenv').config();
const { S3Client, GetBucketLocationCommand } = require('@aws-sdk/client-s3');

async function checkRegion() {
    console.log("🔍 Checking the true region of your bucket...");
    try {
        const s3 = new S3Client({
            region: 'us-east-1', // Global fallback to ask for location
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
            }
        });

        const data = await s3.send(new GetBucketLocationCommand({ Bucket: process.env.S3_BUCKET_NAME }));
        
        // AWS returns null/empty for us-east-1
        const trueRegion = data.LocationConstraint || 'us-east-1';
        
        console.log(`\n✅ FOUND IT! Your bucket is actually located in: ${trueRegion}`);
        console.log(`\n👉 Right now, your .env file has AWS_REGION=${process.env.AWS_REGION}`);
        
        if (trueRegion !== process.env.AWS_REGION) {
            console.log(`❌ This mismatch is exactly why the upload crashes after hitting 100%!`);
            console.log(`\n💡 HOW TO FIX IT:`);
            console.log(`Open your .env file and change it to exactly: AWS_REGION=${trueRegion}`);
        } else {
            console.log(`✅ Your region matches perfectly.`);
        }
    } catch (err) {
        console.error("Error checking region:", err.message);
    }
}

checkRegion();
