const express = require('express');
const router = express.Router();
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { uploadToS3 } = require('../services/s3Service');
const { saveMetadata } = require('../services/dbService');

// File size limit: 100MB per file with memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 100 * 1024 * 1024 }
});

const getCategoryFromMimeType = (mimeType) => {
    if (mimeType.includes('image')) return 'image';
    if (mimeType.includes('pdf')) return 'pdf';
    if (mimeType.includes('video')) return 'video';
    if (mimeType.includes('audio')) return 'audio';
    if (mimeType.includes('word') || mimeType.includes('document')) return 'doc';
    if (mimeType.includes('zip') || mimeType.includes('compressed')) return 'zip';
    return 'other';
};

// Accept multiple files
router.post('/', upload.array('files', 15), async (req, res, next) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, message: 'No files provided' });
        }

        const uploadedResponses = [];
        console.log(`[Upload API] Processing upload for ${req.files.length} files`);

        for (const file of req.files) {
            // 1. Upload buffer to S3
            const s3Key = await uploadToS3(file);

            // 2. Construct metadata
            const metadata = {
                id: uuidv4(),
                originalName: file.originalname,
                s3Key: s3Key,
                size: file.size,
                mimeType: file.mimetype,
                category: getCategoryFromMimeType(file.mimetype),
                uploadedAt: new Date().toISOString(),
                shareId: uuidv4()
            };

            // 3. Save metadata to DynamoDB
            await saveMetadata(metadata);

            // 4. Construct client safe response format
            uploadedResponses.push({
                id: metadata.id,
                name: metadata.originalName,
                size: metadata.size,
                category: metadata.category,
                uploadedAt: metadata.uploadedAt,
                shareId: metadata.shareId,
                // We keep a local reference to URL generation via API instead of exposing raw S3 directly
            });
        }

        // Return mapped to single structure compatibility as requested
        res.status(201).json({
            success: true,
            file: uploadedResponses[0], // backward compatibility if single 
            files: uploadedResponses
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
