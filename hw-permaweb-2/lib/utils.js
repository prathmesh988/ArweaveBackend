import sharp from "sharp";
import fs from "fs";

export async function compressImage(
  imageBuffer,
  outputPath,
  targetSizeKB = 100,
  mimeType
) {
  console.log("Starting aggressive image compression with buffer...");

  try {
    // Get original size from buffer
    const originalSize = imageBuffer.length;
    console.log(`Original file size: ${(originalSize / 1024).toFixed(2)} KB`);

    // Start with reasonable dimensions
    let width = 320;
    let height = 240;
    let quality = 80;

    // Try progressive compression until we hit target size
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      let sharpInstance = sharp(imageBuffer)
        .resize(width, height, { fit: "inside", withoutEnlargement: true });

      // Apply compression based on mime type
      if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
        sharpInstance = sharpInstance.jpeg({ quality });
      } else if (mimeType === "image/png") {
        sharpInstance = sharpInstance.png({
          quality,
          compressionLevel: 9,
          palette: true,
        });
      } else if (mimeType === "image/webp") {
        sharpInstance = sharpInstance.webp({ quality });
      } else {
        // Convert unsupported formats to JPEG for better compression
        sharpInstance = sharpInstance.jpeg({ quality });
        outputPath = outputPath.replace(/\.[^/.]+$/, ".jpg");
      }

      // Write the compressed image
      await sharpInstance.toFile(outputPath);

      // Check file size
      const compressedSize = fs.statSync(outputPath).size;
      const compressedSizeKB = compressedSize / 1024;

      console.log(
        `Attempt ${attempts + 1}: ${compressedSizeKB.toFixed(
          2
        )} KB (${width}x${height}, quality: ${quality})`
      );

      if (compressedSizeKB <= targetSizeKB) {
        console.log(
          `Successfully compressed to ${compressedSizeKB.toFixed(2)} KB`
        );

        // Return compression settings as "key"
        const compressionKey = {
          method: "standard",
          width,
          height,
          quality,
          originalMimeType: mimeType,
          finalMimeType: outputPath.includes(".jpg") ? "image/jpeg" : mimeType,
          attempts: attempts + 1,
          originalSizeKB: (originalSize / 1024).toFixed(2),
          compressedSizeKB: compressedSizeKB.toFixed(2),
          compressionRatio: (
            ((originalSize - compressedSize) / originalSize) *
            100
          ).toFixed(1),
        };

        return {
          outputPath,
          compressionKey,
        };
      }

      // Adjust parameters for next attempt
      if (compressedSizeKB > targetSizeKB * 1.5) {
        // If we're way over, reduce dimensions more aggressively
        width = Math.floor(width * 0.8);
        height = Math.floor(height * 0.8);
      } else {
        // If we're close, just reduce quality
        quality = Math.max(10, quality - 10);
      }

      // Ensure minimum dimensions
      if (width < 100 || height < 75) {
        width = 100;
        height = 75;
        quality = Math.max(5, quality - 5);
      }

      attempts++;
    }

    // 🟢 Check final size, fallback to extremeCompress if still too big
    const finalSizeKB = fs.statSync(outputPath).size / 1024;
    console.log(`Final compressed size: ${finalSizeKB.toFixed(2)} KB`);

    if (finalSizeKB > targetSizeKB) {
      console.warn(
        `⚠️ Still larger than ${targetSizeKB}KB, using extremeCompress...`
      );
      return await extremeCompress(imageBuffer, outputPath, targetSizeKB);
    }

    // If we reach here, standard compression didn't achieve target
    const compressionKey = {
      method: "standard_max_attempts",
      width,
      height,
      quality,
      originalMimeType: mimeType,
      finalMimeType: outputPath.includes(".jpg") ? "image/jpeg" : mimeType,
      attempts: maxAttempts,
      originalSizeKB: (originalSize / 1024).toFixed(2),
      compressedSizeKB: finalSizeKB.toFixed(2),
      compressionRatio: (
        ((originalSize - fs.statSync(outputPath).size) / originalSize) *
        100
      ).toFixed(1),
    };

    return {
      outputPath,
      compressionKey,
    };
    
  } catch (error) {
    console.error("Error compressing image:", error);
    throw error;
  }
}

// Alternative function for extreme compression
export async function extremeCompress(imageBuffer, outputPath, maxSizeKB = 50) {
  console.log("Starting extreme compression with buffer...");

  try {
    const originalSize = imageBuffer.length;

    // Very aggressive initial settings
    let width = 200;
    let height = 150;
    let quality = 30;

    // Convert to JPEG with very aggressive compression
    const jpegOutput = outputPath.replace(/\.[^/.]+$/, ".jpg");

    await sharp(imageBuffer)
      .resize(width, height, { fit: "inside", withoutEnlargement: true })
      .grayscale() // Convert to grayscale for additional compression
      .jpeg({
        quality,
        progressive: true,
        mozjpeg: true, // Use mozjpeg encoder for better compression
      })
      .toFile(jpegOutput);

    const finalSize = fs.statSync(jpegOutput).size / 1024;
    console.log(`Extreme compression complete: ${finalSize.toFixed(2)} KB`);

    // Return extreme compression settings
    const compressionKey = {
      method: "extreme",
      width,
      height,
      quality,
      grayscale: true,
      progressive: true,
      mozjpeg: true,
      originalMimeType: "various",
      finalMimeType: "image/jpeg",
      originalSizeKB: (originalSize / 1024).toFixed(2),
      compressedSizeKB: finalSize.toFixed(2),
      compressionRatio: (
        ((originalSize - fs.statSync(jpegOutput).size) / originalSize) *
        100
      ).toFixed(1),
    };

    return {
      outputPath: jpegOutput,
      compressionKey,
    };
  } catch (error) {
    console.error("Error in extreme compression:", error);
    throw error;
  }
}

// Utility function to apply stored compression settings to new images
export async function applyCompressionKey(imageBuffer, outputPath, compressionKey) {
  console.log("Applying stored compression settings...");

  try {
    if (compressionKey.method === "extreme") {
      const jpegOutput = outputPath.replace(/\.[^/.]+$/, ".jpg");

      let sharpInstance = sharp(imageBuffer)
        .resize(compressionKey.width, compressionKey.height, {
          fit: "inside",
          withoutEnlargement: true,
        });

      if (compressionKey.grayscale) {
        sharpInstance = sharpInstance.grayscale();
      }

      sharpInstance = sharpInstance.jpeg({
        quality: compressionKey.quality,
        progressive: compressionKey.progressive || false,
        mozjpeg: compressionKey.mozjpeg || false,
      });

      await sharpInstance.toFile(jpegOutput);
      return jpegOutput;
    } else {
      // Standard compression
      let sharpInstance = sharp(imageBuffer)
        .resize(compressionKey.width, compressionKey.height, {
          fit: "inside",
          withoutEnlargement: true,
        });

      if (compressionKey.finalMimeType === "image/jpeg") {
        sharpInstance = sharpInstance.jpeg({ quality: compressionKey.quality });
        outputPath = outputPath.replace(/\.[^/.]+$/, ".jpg");
      } else if (compressionKey.finalMimeType === "image/png") {
        sharpInstance = sharpInstance.png({
          quality: compressionKey.quality,
          compressionLevel: 9,
          palette: true,
        });
      } else if (compressionKey.finalMimeType === "image/webp") {
        sharpInstance = sharpInstance.webp({ quality: compressionKey.quality });
      }

      await sharpInstance.toFile(outputPath);
      return outputPath;
    }
  } catch (error) {
    console.error("Error applying compression key:", error);
    throw error;
  }
}
