import express from "express";
import multer from "multer";
import { exec } from "child_process";
import { Client, Databases, ID } from "node-appwrite";
import path from "path";
import { fileURLToPath } from "url";
import { configDotenv } from "dotenv";
import fs from "fs";
import cors from "cors";
import { compressImage } from "./lib/utils.js";
configDotenv();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
app.use(cors());
app.use(express.json());
// ✅ Appwrite Client Setup
const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1") // Your Appwrite endpoint
  .setProject(process.env.PROJECT_ID) // Your project ID
  .setKey(process.env.API_SECRET); // API key with DB write perms

const FOLDER_ID = process.env.ARDIRVE_FOLDER_ID;

const databases = new Databases(client);
const databaseId = process.env.DATABASE_ID; // Your DB ID
const collectionId = process.env.COLLECTION_ID; // Your Collection ID

// ✅ Upload Route
app.post("/upload", upload.single("file"), async (req, res) => {
  console.log('Upload endpoint hit');
  
  if (!req.file) {
    console.log("No file uploaded");
    return res.status(400).json({ error: "No file uploaded" });
  }

  console.log("File details:", {
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size
  });

  const imageBuffer = req.file.buffer;
  const walletPath = path.join(__dirname, ".demo-arweave-wallet.json");
  const userId = req.body.userId; // client sends userId in body

  if (!userId) {
    console.log("Missing userId");
    return res.status(400).json({ error: "Missing userId" });
  }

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
    
    // Compress the image
    try {
      const compressedImage = await compressImage(
        imageBuffer,
        tempFilePath,
        80,
        req.file.mimetype
      );
      console.log("Image compressed:", compressedImage);
    } catch (compressionError) {
      console.warn("Image compression failed, using original:", compressionError.message);
      // Continue with original file if compression fails
    }
   

    console.log("Uploading to Arweave...");
    exec(
      `npx ardrive upload-file -l "${tempFilePath}" --content-type "${req.file.mimetype}" -w "${walletPath}" --turbo -F ${FOLDER_ID}`,
      async (err, stdout, stderr) => {
        // Clean up temporary file
        try {
          fs.unlinkSync(tempFilePath);
        } catch (cleanupErr) {
          console.warn("Could not delete temporary file:", cleanupErr);
        }

        console.log("STDOUT:", stdout);
        console.log("STDERR:", stderr);
        
        if (err) {
          console.error("Arweave Upload Error:", err);
          return res.status(500).json({ error: "Upload failed" });
        }

        if (!stdout) {
          return res.status(500).json({ error: "No output from ArDrive CLI" });
        }

        try {
          // 🔑 Extract JSON block from mixed stdout
          const jsonMatch = stdout.match(/\{[\s\S]*\}/);
          if (!jsonMatch) {
            throw new Error("No JSON found in CLI output");
          }

          const output = JSON.parse(jsonMatch[0]); // Parse only the JSON part
          const txId = output.created.find((o) => o.type === "file").dataTxId;
          const url = `https://arweave.net/${txId}`;
          console.log("File uploaded to Arweave:", url);
          await databases.createDocument(
            databaseId,
            collectionId,
            ID.unique(),
            {
              userId,
              url,
              contentType: req.file.mimetype,
              originalName: req.file.originalname,
              size: req.file.size,
              createdAt: new Date().toISOString(),
              stdout,
            }
          );

          res.json({
            url,
            originalName: req.file.originalname,
            size: req.file.size,
            contentType: req.file.mimetype,
          });
        } catch (e) {
          console.error("Parsing Error:", e, "\nRaw STDOUT:", stdout);
          res.status(500).json({ error: "Could not parse Arweave response" });
        }
      }
    );
  } catch (fileErr) {
    console.error("File write error:", fileErr);
    res.status(500).json({ error: "Could not process uploaded file" });
  }
});

// Error handling
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

app.listen(3000, () =>
  console.log("🚀 Server running on http://localhost:3000")
);
