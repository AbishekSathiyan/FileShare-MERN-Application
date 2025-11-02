// gridfsService.js
import { GridFSBucket } from "mongodb";
export async function storeToGridFS(mongoClient, bucketName, buffer, filename, contentType) {
  const bucket = new GridFSBucket(mongoClient.db(), { bucketName });
  const uploadStream = bucket.openUploadStream(filename, { contentType });
  uploadStream.end(buffer);
  return new Promise((resolve, reject) => {
    uploadStream.on("finish", (file) => resolve(file._id));
    uploadStream.on("error", reject);
  });
}
