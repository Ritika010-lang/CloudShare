const express = require('express');
const router = express.Router();
const { getFileByShareId } = require('../services/dbService');
const { getPresignedDownloadUrl } = require('../services/s3Service');

// GET /api/share/:shareId
router.get('/:shareId', async (req, res, next) => {
    try {
        console.log(`[Share API] Resolving share link: ${req.params.shareId}`);
        // 1. Look up file by shareId
        const fileMeta = await getFileByShareId(req.params.shareId);
        if (!fileMeta) {
            return res.status(404).json({ success: false, message: 'Shared file not found or link expired.' });
        }

        // 2. Generate pre-signed S3 download URL (1 hour validity mechanism handled uniformly via s3Service)
        const downloadUrl = await getPresignedDownloadUrl(fileMeta.s3Key);

        res.status(200).json({
            success: true,
            file: {
                name: fileMeta.originalName,
                size: fileMeta.size,
                category: fileMeta.category
            },
            downloadUrl
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
