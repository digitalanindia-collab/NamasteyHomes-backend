import multer from "multer";
import { AppError } from "../utils/AppError.js";

const allowedTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function fileFilter(req, file, cb) {
  if (allowedTypes[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new AppError("Only JPG, PNG or WEBP images are allowed", 400));
  }
}

const categoryStorage = multer.diskStorage({
  destination: "uploads/categories",
  filename: (req, file, cb) => {
    cb(null, "category-" + Date.now() + allowedTypes[file.mimetype]);
  },
});

const propertyStorage = multer.diskStorage({
  destination: "uploads/properties",
  filename: (req, file, cb) => {
    const random = Math.round(Math.random() * 1000000);
    cb(
      null,
      "property-" + Date.now() + "-" + random + allowedTypes[file.mimetype],
    );
  },
});

export const uploadCategoryImage = multer({
  storage: categoryStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter,
}).single("image");

export const uploadPropertyImages = multer({
  storage: propertyStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter,
}).array("images", 10);
