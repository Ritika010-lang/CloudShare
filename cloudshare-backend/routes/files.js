const express = require('express');
const router = express.Router();
const { getAllFiles, getFileById, deleteMetadata } = require('../services/dbService');
const { getPresignedDownloadUrl, deleteFromS3 } = require('../services/s3Service');

// GET /api/files
router.get('/', async (req, res, next) => {
    try {
        console.log(`[Files API] Fetching all files`);
        const files = await getAllFiles();

        const totalSize = files.reduce((acc, file) => acc + (file.size || 0), 0);

        // Map and sanitize for frontend
        const safeFiles = files.map(file => ({
            id: file.id,
            name: file.originalName,
            size: file.size,
            category: file.category,
            uploadedAt: file.uploadedAt,
            shareId: file.shareId,
            mimeType: file.mimeType
        }));

        res.status(200).json({ 
            success: true,
            files: safeFiles, 
            totalSize, 
            fileCount: safeFiles.length 
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/files/:id/download
router.get('/:id/download', async (req, res, next) => {
    try {
        console.log(`[Files API] Generating download link for file: ${req.params.id}`);
        // 1. Validate file exists in DB
        const fileMeta = await getFileById(req.params.id);
        if (!fileMeta) {
            return res.status(404).json({ success: false, message: 'File not found' });
        }

        // 2. Generate presigned URL
        const downloadUrl = await getPresignedDownloadUrl(fileMeta.s3Key);

        res.status(200).json({ 
            success: true,
            downloadUrl 
        });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/files/:id
router.delete('/:id', async (req, res, next) => {
    try {
        console.log(`[Files API] Attempting to delete file: ${req.params.id}`);
        // 1. Fetch metadata to retrieve S3 Key
        const fileMeta = await getFileById(req.params.id);
        if (!fileMeta) {
            return res.status(404).json({ success: false, message: 'File not found' });
        }

        // 2. Delete from S3 Data Layer
        await deleteFromS3(fileMeta.s3Key);

        // 3. Delete from DynamoDB Metadata Layer
        await deleteMetadata(fileMeta.id);

        res.status(200).json({ success: true, message: 'File deleted successfully' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
