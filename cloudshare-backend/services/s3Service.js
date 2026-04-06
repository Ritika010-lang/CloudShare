const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const s3Client = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    }
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME;

const uploadToS3 = async (file) => {
    try {
        const fileExtension = path.extname(file.originalname);
        const s3Key = `${uuidv4()}${fileExtension}`;

        const command = new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: s3Key,
            Body: file.buffer,
            ContentType: file.mimetype,
        });

        console.log(`[S3] Uploading file to bucket: ${BUCKET_NAME}, Key: ${s3Key}`);
        await s3Client.send(command);

        return s3Key;
    } catch (error) {
        console.error('[S3 Error] Upload Failed:', error);
        throw error;
    }
};

const deleteFromS3 = async (s3Key) => {
    try {
        const command = new DeleteObjectCommand({
            Bucket: BUCKET_NAME,
            Key: s3Key,
        });

        console.log(`[S3] Deleting file from bucket: ${BUCKET_NAME}, Key: ${s3Key}`);
        await s3Client.send(command);
        return true;
    } catch (error) {
        console.error('[S3 Error] Deletion Failed:', error);
        throw error;
    }
};

const getPresignedDownloadUrl = async (s3Key) => {
    try {
        const command = new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: s3Key,
        });

        console.log(`[S3] Generating pre-signed URL for Key: ${s3Key}`);
        // Valid for 3600 seconds (1 hour)
        const downloadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
        return downloadUrl;
    } catch (error) {
        console.error('[S3 Error] Pre-signed URL Generation Failed:', error);
        throw error;
    }
};

module.exports = {
    uploadToS3,
    deleteFromS3,
    getPresignedDownloadUrl
};
