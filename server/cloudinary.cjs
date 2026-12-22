
const cloudinary = require("cloudinary").v2;
const dotenv = require("dotenv");
const path = require("path");

// Load server environment variables
dotenv.config({
  path: path.join(__dirname, ".env")
});

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

// Validate configuration
const requiredCredentials = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET"
];

const missingCredentials = requiredCredentials.filter(
  (key) => !process.env[key]
);

if (missingCredentials.length > 0) {
  throw new Error(
    `Missing Cloudinary environment variables: ${missingCredentials.join(", ")}`
  );
}

console.log("Cloudinary configuration loaded successfully.");

module.exports = cloudinary;
