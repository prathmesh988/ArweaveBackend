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

    let width = 320;
    let height = 240;
    let quality = 80;

    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const testImage = image.clone();
      testImage.resize(width, height);

      if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
        testImage.quality(quality);
        await testImage.writeAsync(outputPath);
      } else if (mimeType === "image/png") {
        testImage.color([{ apply: "desaturate", params: [10] }]);
        await testImage.writeAsync(outputPath);
      } else if (mimeType === "image/webp") {
        testImage.quality(quality);
        await testImage.writeAsync(outputPath);
      } else {
        testImage.quality(quality);
        outputPath = outputPath.replace(/\.[^/.]+$/, ".jpg");
        await testImage.writeAsync(outputPath);
      }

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

      if (compressedSizeKB > targetSizeKB * 1.5) {
        width = Math.floor(width * 0.8);
        height = Math.floor(height * 0.8);
      } else {
        quality = Math.max(10, quality - 10);
      }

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
      const { extremeCompress } = await import("./utils.js");
      return await extremeCompress(inputPath, outputPath, targetSizeKB);
    }

    return outputPath;
  } catch (error) {
    console.error("Error compressing image:", error);
    throw error;
  }
}
