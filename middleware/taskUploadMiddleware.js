
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// ==========================================
// 1. UPLOAD DIRECTORY
// ==========================================
const uploadDirectory = path.join(
  __dirname,
  "../uploads/task-screenshots"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

// ==========================================
// 2. FILE STORAGE
// ==========================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const uniqueName =
      `task-${req.params.taskId}-${crypto.randomUUID()}${extension}`;

    cb(null, uniqueName);
  }
});

// ==========================================
// 3. PRELIMINARY MIME VALIDATION
// ==========================================
const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

const fileFilter = (req, file, cb) => {
  if (!allowedTypes.includes(file.mimetype)) {
    return cb(
      new Error("Only JPG, PNG and WebP images are allowed")
    );
  }

  cb(null, true);
};

// ==========================================
// 4. MULTER CONFIGURATION
// ==========================================
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5
  }
});

// ==========================================
// 5. CHECK ACTUAL IMAGE CONTENT
// ==========================================
const isValidImage = async (filePath) => {
  const buffer = await fs.promises.readFile(filePath);

  // JPEG signature
  const isJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;

  // PNG signature
  const isPng =
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([
        0x89, 0x50, 0x4e, 0x47,
        0x0d, 0x0a, 0x1a, 0x0a
      ])
    );

  // WebP signature: RIFF....WEBP
  const isWebp =
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP";

  return isJpeg || isPng || isWebp;
};

// ==========================================
// 6. CLEAN UP UPLOADED FILES
// ==========================================
const cleanupFiles = async (files = []) => {
  await Promise.all(
    files.map(async (file) => {
      try {
        await fs.promises.unlink(file.path);
      } catch (error) {
        if (error.code !== "ENOENT") {
          console.error("File cleanup error:", error.message);
        }
      }
    })
  );
};

// ==========================================
// 7. UPLOAD + CONTENT VALIDATION MIDDLEWARE
// ==========================================
const uploadTaskScreenshots = (req, res, next) => {
  upload.array("screenshots", 5)(req, res, async (error) => {
    if (error) {
      await cleanupFiles(req.files || []);
      return next(error);
    }
    console.log("MULTER REQUEST BODY:", req.body);
console.log("MULTER UPLOADED FILES:", req.files);

    try {
      const files = req.files || [];

      console.log("FILES RECEIVED:", files.length);

files.forEach((file) => {
  console.log({
    fieldname: file.fieldname,
    originalname: file.originalname,
    path: file.path,
    mimetype: file.mimetype,
    size: file.size
  });
});
      for (const file of files) {
        const valid = await isValidImage(file.path);

        if (!valid) {
          await cleanupFiles(files);

          return res.status(400).json({
            message: `Invalid image content: ${file.originalname}`
          });
        }
      }

      next();
    } catch (validationError) {
      await cleanupFiles(req.files || []);
      next(validationError);
    }
  });
};

// ==========================================
// EXPORT
// ==========================================
module.exports = uploadTaskScreenshots;
