# ☁️ CloudShare

![CloudShare Preview](https://img.shields.io/badge/Status-Complete-success?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Tech-Node.js%20%7C%20AWS%20S3%20%7C%20DynamoDB-blue?style=for-the-badge)

**CloudShare** is a full-stack, cloud-native file storage SaaS application. It allows users to securely upload, manage, and share massive files over the internet with real-time UI tracking. 

Built with a stunning **Glassmorphism** frontend design, CloudShare skips local storage and streams user files directly into **Amazon Web Services (AWS)** for infinite scalability.

---

## ✨ Features

- **🚀 Live AWS Streaming:** Files are piped securely into an AWS S3 Bucket, bypassing local server disks entirely using in-memory buffering.
- **📊 Real-time Dashboard:** Automatically tracks metadata (file sizes, names, dates) using an AWS DynamoDB NoSQL database.
- **🎨 Glassmorphism UI:** A sleek, modern user interface built with Vanilla CSS `backdrop-filter` rendering.
- **📈 Native Progress Tracking:** Drag & Drop upload zones use `XMLHttpRequest` to calculate live byte-for-byte packet transfers.
- **🔗 Secure Sharing:** Generates unguessable, pre-signed AWS download links that expire to protect user data.
- **🔒 Storage Quotas:** Computes a 15 GB total storage limit automatically.

---

## 🛠️ Tech Stack Architecture

**Frontend:**
- HTML5 / Vanilla CSS3 (Custom Glassmorphism system)
- JavaScript (ES6+ with Fetch API & XHR handling)

**Backend:**
- Node.js & Express.js
- Multer (Memory Storage integration)
- CORS & Helmet (Security Middleware)

**Cloud Infrastructure:**
- **Amazon S3:** Object storage for physical file payload.
- **Amazon DynamoDB:** High-performance database for structured metadata.

---

## 💻 How to Run Locally

To boot this application yourself, you will need Node.js installed and an active AWS Account.

### 1. AWS Configuration Required
1. Create an **S3 Bucket**.
2. Create a **DynamoDB Table** with the Partition Key set strictly to `id` (String).
3. Generate an **IAM User Access Key** with `AmazonS3FullAccess` and `AmazonDynamoDBFullAccess`.

### 2. Environment Variables
Navigate into `/cloudshare-backend` and rename `.env.example` to `.env`. Fill it with your keys:
```env
AWS_REGION=your-aws-region
AWS_ACCESS_KEY_ID=your-key-here
AWS_SECRET_ACCESS_KEY=your-secret-here
S3_BUCKET_NAME=your-bucket
DYNAMODB_TABLE=your-table
PORT=5000
FRONTEND_URL=null
```

### 3. Start the Application
```bash
# Go into the backend directory
cd cloudshare-backend

# Install the necessary dependencies
npm install

# Start the Express server
npm run dev
```

### 4. Launch the UI
Double-click `index.html` located in the root folder to open it in your browser. Start uploading!

---
*Built as an Advanced Cloud College Engineering Project.*
