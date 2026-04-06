const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, ScanCommand, DeleteCommand, GetCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    }
});

const docClient = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.DYNAMODB_TABLE;

const saveMetadata = async (metadata) => {
    try {
        const command = new PutCommand({
            TableName: TABLE_NAME,
            Item: metadata
        });
        
        console.log(`[DynamoDB] Saving metadata for file id: ${metadata.id}`);
        await docClient.send(command);
        return metadata;
    } catch (error) {
        console.error('[DynamoDB Error] Save Metadata Failed:', error);
        throw error;
    }
};

const getAllFiles = async () => {
    try {
        const command = new ScanCommand({
            TableName: TABLE_NAME
        });

        console.log(`[DynamoDB] Fetching all files...`);
        const response = await docClient.send(command);
        return response.Items || [];
    } catch (error) {
        console.error('[DynamoDB Error] Get All Files Failed:', error);
        throw error;
    }
};

const getFileById = async (id) => {
    try {
        const command = new GetCommand({
            TableName: TABLE_NAME,
            Key: { id }
        });
        
        console.log(`[DynamoDB] Fetching file by id: ${id}`);
        const response = await docClient.send(command);
        return response.Item;
    } catch (error) {
         console.error('[DynamoDB Error] Get File By Id Failed:', error);
         throw error;
    }
};

const deleteMetadata = async (id) => {
    try {
        const command = new DeleteCommand({
            TableName: TABLE_NAME,
            Key: { id }
        });

        console.log(`[DynamoDB] Deleting metadata for file id: ${id}`);
        await docClient.send(command);
        return true;
    } catch (error) {
        console.error('[DynamoDB Error] Delete Metadata Failed:', error);
        throw error;
    }
};

const getFileByShareId = async (shareId) => {
    try {
        const command = new ScanCommand({
            TableName: TABLE_NAME,
            FilterExpression: 'shareId = :val',
            ExpressionAttributeValues: { ':val': shareId }
        });

        console.log(`[DynamoDB] Fetching file by shareId: ${shareId}`);
        const response = await docClient.send(command);
        return response.Items.length > 0 ? response.Items[0] : null;
    } catch (error) {
        console.error('[DynamoDB Error] Get File by ShareId Failed:', error);
        throw error;
    }
};

module.exports = {
    saveMetadata,
    getAllFiles,
    getFileById,
    deleteMetadata,
    getFileByShareId
};
