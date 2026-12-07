import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';

export const thumbnailUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => callback(null, file.mimetype.startsWith('image/')),
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadThumbnail = (buffer) => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream({ folder: 'explay' }, (error, result) =>
    error ? reject(error) : resolve(result));
  stream.end(buffer);
});

export const deleteThumbnail = (publicId) => publicId
  ? cloudinary.uploader.destroy(publicId)
  : Promise.resolve();
