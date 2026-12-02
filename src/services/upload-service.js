import cloudinary from "../config/cloudinary.js";

export const uploadService = {
  async uploadImageBuffer(fileBuffer, folder = "project2/users") {
    if (!fileBuffer) {
      const err = new Error("Image file is required");
      err.statusCode = 400;
      throw err;
    }

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
          transformation: [{ width: 500, height: 500, crop: "limit" }],
        },
        (error, result) => {
          if (error) {
            return reject(error);
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      );

      stream.end(fileBuffer);
    });
  },

  async deleteImage(publicId) {
    if (!publicId) return;
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    } catch (err) {
      console.error("Failed to delete old image from Cloudinary:", err.message);
    }
  },
};