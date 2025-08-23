import Jimp from "jimp";
import fs from "fs";

export async function compressImage(
  inputPath,
  outputPath,
  targetSizeKB = 100,
  mimeType
) {
  console.log("Starting aggressive image compression...");

  try {
    const image = await Jimp.read(inputPath);
    const originalSize = fs.statSync(inputPath).size;
    console.log(`Original file size: ${(originalSize / 1024).toFixed(2)} KB`);

    // Start with reasonable dimensions
    let width = 320;
    let height = 240;
    let quality = 80;

    // Try progressive compression until we hit target size
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      // Create a copy for this attempt
      const testImage = image.clone();

      // Resize image
      testImage.resize(width, height);

      // Apply compression based on mime type
      if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
        testImage.quality(quality);
        await testImage.writeAsync(outputPath);
      } else if (mimeType === "image/png") {
        // PNG compression is different - reduce colors
        testImage.color([{ apply: "desaturate", params: [10] }]);
        await testImage.writeAsync(outputPath);
      } else if (mimeType === "image/webp") {
        // Convert to JPEG for better compression, then save as webp
        testImage.quality(quality);
        await testImage.writeAsync(outputPath);
      } else {
        // Convert unsupported formats to JPEG for better compression
        testImage.quality(quality);
        outputPath = outputPath.replace(/\.[^/.]+$/, ".jpg");
        await testImage.writeAsync(outputPath);
      }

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
        return outputPath;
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

    console.log(
      `Final compressed size: ${(fs.statSync(outputPath).size / 1024).toFixed(
        2
      )} KB`
    );
    return outputPath;
  } catch (error) {
    console.error("Error compressing image:", error);
    throw error;
  }
}

// Alternative function for extreme compression
export async function extremeCompress(inputPath, outputPath, maxSizeKB = 50) {
  console.log("Starting extreme compression...");

  try {
    const image = await Jimp.read(inputPath);

    // Very aggressive initial settings
    let width = 200;
    let height = 150;
    let quality = 30;

    const testImage = image.clone();

    // Resize and compress
    testImage
      .resize(width, height)
      .quality(quality)
      .greyscale() // Convert to grayscale for additional compression
      .contrast(0.1); // Slight contrast adjustment

    // Save as JPEG for maximum compression
    const jpegOutput = outputPath.replace(/\.[^/.]+$/, ".jpg");
    await testImage.writeAsync(jpegOutput);

    const finalSize = fs.statSync(jpegOutput).size / 1024;
    console.log(`Extreme compression complete: ${finalSize.toFixed(2)} KB`);

    return jpegOutput;
  } catch (error) {
    console.error("Error in extreme compression:", error);
    throw error;
  }
}
