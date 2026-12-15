import multer from "multer";
import { env } from "../config/env";

const MB = 1024 * 1024;
const MAX_FILES_PER_REQUEST = 20;

/**
 * Files are held in memory, sniffed and processed, then written to disk.
 * The size limit is the largest configured category; each category is checked again after detection.
 */
const largestAllowed = Math.max(env.MAX_IMAGE_SIZE_MB, env.MAX_DOCUMENT_SIZE_MB, env.MAX_VIDEO_SIZE_MB) * MB;

export const uploadFiles = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: largestAllowed,
    files: MAX_FILES_PER_REQUEST,
    fields: 10,
    fieldSize: 64 * 1024,
  },
}).array("files", MAX_FILES_PER_REQUEST);

export const uploadLimits = {
  maxBytes: {
    image: env.MAX_IMAGE_SIZE_MB * MB,
    document: env.MAX_DOCUMENT_SIZE_MB * MB,
    video: env.MAX_VIDEO_SIZE_MB * MB,
  },
};
