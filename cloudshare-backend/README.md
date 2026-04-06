# CloudShare Node.js/AWS Backend

Production-ready backend for the CloudShare file uploading system. Engineered cleanly using `Express.js`, `AWS S3 SDK v3`, and `AWS DynamoDB SDK v3`.

## Prerequisites
- Node.js v18+ 
- AWS Account with an S3 Bucket and a DynamoDB Table created.
- PM2 installed globally (for production EC2 deployments).

## Setup
1. Open this directory and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your AWS credentials.
   ```env
   AWS_REGION=ap-south-1
   AWS_ACCESS_KEY_ID=your_key
   AWS_SECRET_ACCESS_KEY=your_secret
   S3_BUCKET_NAME=your_storage_bucket
   DYNAMODB_TABLE=your_metadata_table
   PORT=5000
   FRONTEND_URL=https://your-frontend-domain.com
   ```
3. Set your DynamoDB Table Partition Key to precisely `id` (Type: `String`).

## Running Locally
```bash
npm run dev
```

## Running in Production (EC2 / Free Tier VPS)
1. Install PM2: `npm install -g pm2`
2. Start the ecosystem: `pm2 start ecosystem.config.js`
3. Automatically load on reboot: `pm2 startup` and `pm2 save`.
4. Configure Nginx as a reverse proxy pointing to your `localhost:5000`.

## API Endpoints Architecture
- `POST /api/upload`: Expects `multipart/form-data` containing `files`. Buffers stream natively to S3 saving metadata maps immediately to DynamoDB.
- `GET /api/files`: Securely retrieves formatted document listings metadata for frontend UI synchronization.
- `GET /api/files/:id/download`: Safely exchanges resource ID validation for an expirable direct-download Presigned URL over S3.
- `DELETE /api/files/:id`: Destructively wipes from AWS S3 & DynamoDB simultaneously.
- `GET /api/share/:shareId`: Lookbook API for unauthenticated secure URL dispensing per Shareable UI linking.
- `GET /api/storage`: Evaluates byte storage calculations resolving % metrics against 15GB backend restrictions natively.
- `GET /health`: Health probe check utility.
