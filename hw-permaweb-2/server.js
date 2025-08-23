import express from "express";
import multer from "multer";
import { exec } from "child_process";
import { Client, Databases, ID } from "node-appwrite";
import path from "path";
import { fileURLToPath } from "url";
import { configDotenv } from "dotenv";
import fs from "fs";
import cors from "cors";
import { compressImage, extremeCompress } from "./lib/utils.js";
import { uploadFileToArweave } from "./lib/uploadFileToBlockchain.js";

configDotenv();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
app.use(cors());
app.use(express.json());

// ✅ Appwrite Client Setup
const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1")
  .setProject(process.env.PROJECT_ID)
  .setKey(process.env.API_SECRET);

const FOLDER_ID = process.env.ARDIRVE_FOLDER_ID;

const databases = new Databases(client);
const databaseId = process.env.DATABASE_ID;
const collectionId = process.env.COLLECTION_ID;

// Add debugging to check environment variables
console.log("Environment check:");
console.log("FOLDER_ID:", FOLDER_ID);
console.log("DATABASE_ID:", databaseId);
console.log("COLLECTION_ID:", collectionId);
console.log("PROJECT_ID:", process.env.PROJECT_ID);

// ✅ Upload Route
app.post("/upload", upload.single("file"), async (req, res) => {
  console.log("Upload endpoint hit");

  // Check if FOLDER_ID is available
  if (!FOLDER_ID) {
    console.error("FOLDER_ID is undefined! Check your .env file");
    return res.status(500).json({ error: "Server configuration error: Missing FOLDER_ID" });
  }

  if (!req.file) {
    console.log("No file uploaded");
    return res.status(400).json({ error: "No file uploaded" });
  }

  console.log("File details:", {
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
  });

  const imageBuffer = req.file.buffer;
  const walletPath = path.join(__dirname, ".demo-arweave-wallet.json");
 ; // Arbitrary userId for testing

  // Ensure uploads directory exists
  const uploadsDir = path.join(__dirname, "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log("Created uploads directory");
  }

  // Create a temporary file from the buffer for ArDrive CLI
  const tempFilePath = path.join(
    __dirname,
    "uploads",
    `temp-${Date.now()}-${req.file.originalname}`
  );

  try {
    // Write buffer to temporary file first
    fs.writeFileSync(tempFilePath, imageBuffer);
    console.log("Temporary file created:", tempFilePath);

    let compressionKey = null;

    // Compress the image with fallback to extreme compression
    try {
      console.log("Attempting standard compression...");
      const compressionResult = await compressImage(
        imageBuffer,
        tempFilePath,
        100,
        req.file.mimetype
      );

      const { outputPath, compressionKey: key } = compressionResult;
      compressionKey = key;
      console.log("Compression successful with key:", compressionKey);

      // Check if compression achieved target size
      const compressedSize = fs.statSync(outputPath).size / 1024;
      console.log(`Compression result: ${compressedSize.toFixed(2)} KB`);

      if (compressedSize > 100) {
        console.log(
          "Standard compression didn't achieve target. Trying extreme compression..."
        );
        const extremeResult = await extremeCompress(
          imageBuffer,
          tempFilePath,
          50
        );

        compressionKey = extremeResult.compressionKey;
        const finalSize = fs.statSync(extremeResult.outputPath).size / 1024;
        console.log(`Extreme compression result: ${finalSize.toFixed(2)} KB`);
      }
    } catch (compressionError) {
      console.warn(
        "Compression failed, using original:",
        compressionError.message
      );
      // Set default compression key for original file
      compressionKey = {
        method: "none",
        originalSizeKB: (imageBuffer.length / 1024).toFixed(2),
        compressedSizeKB: (imageBuffer.length / 1024).toFixed(2),
        compressionRatio: "0",
      };
    }

    console.log("Uploading to Arweave...");
    uploadFileToArweave(
      tempFilePath,
      walletPath,
      req,
      res,
      databases,
      compressionKey,
      databaseId,
      collectionId,
      FOLDER_ID 
    );
  } catch (fileErr) {
    console.error("File write error:", fileErr);
    res.status(500).json({ error: "Could not process uploaded file" });
  }
});

// Error handling
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

app.listen(3000, () =>
  console.log("🚀 Server running on http://localhost:3000")
);
