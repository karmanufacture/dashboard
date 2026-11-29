import { v2 as cloudinary } from "cloudinary";

function configured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

export function getCloudinary() {
  if (!configured()) {
    throw new Error("Cloudinary env vars are not set");
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export function cloudinaryFolder() {
  return process.env.CLOUDINARY_FOLDER?.trim() || "karma-sales";
}

export async function uploadBuffer(params: {
  buffer: Buffer;
  filename?: string;
  mimeType?: string;
  folder?: string;
}) {
  const cld = getCloudinary();
  const folder = params.folder ?? cloudinaryFolder();

  return new Promise<{
    publicId: string;
    url: string;
    secureUrl: string;
    bytes: number;
    format?: string;
  }>((resolve, reject) => {
    const stream = cld.uploader.upload_stream(
      {
        folder,
        resource_type: "auto",
        public_id: params.filename?.replace(/\.[^.]+$/, ""),
      },
      (err, result) => {
        if (err || !result) {
          reject(err ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve({
          publicId: result.public_id,
          url: result.url,
          secureUrl: result.secure_url,
          bytes: result.bytes,
          format: result.format,
        });
      },
    );
    stream.end(params.buffer);
  });
}

export function isCloudinaryConfigured() {
  return configured();
}
