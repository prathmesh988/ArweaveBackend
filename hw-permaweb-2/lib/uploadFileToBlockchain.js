import fs from "fs";
import { exec } from "child_process";
import { ID } from "node-appwrite";
// To store all the uploaded file to blockchain we need to set a basic database to keep track of the uploads 👈👈👈
// We will use Appwrite database for this example
// Make sure to create a collection with the following attributes:
// - url (string)
// - contentType (string)
// - originalName (string)
// - size (string or integer)
// - compressionSettings (string)
// - uploadDate (string or datetime)
// - userId (string) - optional, if you want to track uploads by user
// Adjust the attributes based on your actual Appwrite collection schema

// Upload file to Arweave using ArDrive CLI
// and store metadata in Appwrite database
export const uploadFileToArweave = (
  tempFilePath,
  walletPath,
  req,
  res,
  databases,
  compressionKey,
  databaseId,
  collectionId,
  FOLDER_ID
) => {
  console.log("folder id ", FOLDER_ID);
  if (!FOLDER_ID) {
    console.error("FOLDER_ID is undefined! Check your .env file");
    return res
      .status(500)
      .json({ error: "Server configuration error: Missing FOLDER_ID" });
  }
  const userId = req.body.userId || `test-user-${Date.now()}`;

  // Use ArDrive CLI to upload the file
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

        const output = JSON.parse(jsonMatch[0]);
        const txId = output.created.find((o) => o.type === "file").dataTxId;
        const url = `https://arweave.net/${txId}`;
        console.log("File uploaded to Arweave:", url);

        // Store in database with only the attributes that exist in your collection
        // Remove or adjust these attributes based on your actual Appwrite collection schema
        try {
          await databases.createDocument(
            databaseId,
            collectionId,
            ID.unique(),
            {
              // Only include attributes that exist in your Appwrite collection
              // Comment out or remove any that don't exist:
              url: url,
              contentType: req.file.mimetype,
              originalName: req.file.originalname,
              size: req.file.size.toString(), // Convert to string if needed
              compressionSettings: JSON.stringify(compressionKey),
              uploadDate: new Date().toISOString(),
              userId: userId, // Comment this out if userId attribute doesn't exist
              // stdout: stdout, // Comment this out if stdout attribute doesn't exist
            }
          );
          console.log("Successfully saved to database");
        } catch (dbError) {
          console.error("Database save error:", dbError);
          // Continue even if database save fails
        }

        res.json({
          success: true,
          url,
          originalName: req.file.originalname,
          size: req.file.size,
          contentType: req.file.mimetype,
          compressionKey,
          userId: userId,
        });
      } catch (parseError) {
        console.error("Parsing Error:", parseError, "\nRaw STDOUT:", stdout);
        res.status(500).json({ error: "Could not parse Arweave response" });
      }
    }
  );
};
