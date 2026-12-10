
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Greeting images storage folder
const uploadFolder = path.join(
    __dirname,
    "../uploads/greetings"
);

// Automatically create folder if it doesn't exist
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

// Configure image storage
const storage = multer.diskStorage({

    // Destination folder
    destination: (req, file, cb) => {
        cb(null, uploadFolder);
    },

    // Generate unique filename
    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname).toLowerCase();

        cb(null, uniqueName);
    }
});

// Allowed extensions
const allowedExtensions = [".jpg", ".jpeg", ".png"];

// Allowed MIME types
const allowedMimeTypes = ["image/jpeg", "image/png"];

// Validate uploaded image
const fileFilter = (req, file, cb) => {

    const extension = path.extname(
        file.originalname
    ).toLowerCase();

    if (
        allowedExtensions.includes(extension) &&
        allowedMimeTypes.includes(file.mimetype)
    ) {
        cb(null, true);
    } else {
        cb(
            new Error("Only JPG, JPEG and PNG images are allowed!")
        );
    }
};

// Configure Multer
const uploadGreetingImage = multer({
    storage,
    fileFilter,

    // Maximum image size: 5 MB
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = uploadGreetingImage;
