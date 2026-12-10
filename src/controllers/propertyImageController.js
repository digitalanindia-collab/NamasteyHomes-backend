import fs from "node:fs";
import {
  listImages,
  addImages,
  deleteImage,
  updateCaption,
  setPrimaryImage,
  reorderImages,
} from "../services/propertyImageService.js";

import { AppError } from "../utils/AppError.js";

function getNumber(value) {
  const number = Number(value);

  if (!Number.isInteger(number) || number < 1) {
    throw new AppError("Invalid ID", 400);
  }

  return number;
}

// 1. LIST IMAGES
export async function adminListImages(req, res, next) {
  try {
    const images = await listImages(getNumber(req.params.id));

    res.json({
      success: true,
      data: images,
    });
  } catch (error) {
    next(error);
  }
}

// 2. UPLOAD IMAGES
export async function adminUploadImages(req, res, next) {
  try {
    const propertyId = getNumber(req.params.id);

    if (!req.files || req.files.length === 0) {
      throw new AppError("Please choose at least one image", 400);
    }

    const images = await addImages(propertyId, req.files);

    res.status(201).json({
      success: true,
      data: images,
    });
  } catch (error) {
    // If something failed, remove the files that were just uploaded
    if (req.files) {
      req.files.forEach((file) => fs.unlink(file.path, () => {}));
    }
    next(error);
  }
}

// 3. DELETE IMAGE
export async function adminDeleteImage(req, res, next) {
  try {
    const images = await deleteImage(getNumber(req.params.imageId));

    res.json({
      success: true,
      data: images,
    });
  } catch (error) {
    next(error);
  }
}

// 4. CHANGE CAPTION
export async function adminUpdateImageCaption(req, res, next) {
  try {

    const imageId = getNumber(req.params.imageId);

    const images = await updateCaption(imageId, req.body.caption);

    res.json({
      success: true,
      data: images
    });

  } catch (error) {
    next(error);
  }
}


// 5. SET PRIMARY IMAGE
export async function adminSetPrimaryImage(req, res, next) {
  try {

    const imageId = getNumber(req.params.imageId);

    const images = await setPrimaryImage(imageId);

    res.json({
      success: true,
      data: images
    });

  } catch (error) {
    next(error);
  }
}


// 6. CHANGE ORDER
export async function adminReorderImages(req, res, next) {
  try {

    const propertyId = getNumber(req.params.id);

    const images = await reorderImages(propertyId, req.body.image_ids);

    res.json({
      success: true,
      data: images
    });

  } catch (error) {
    next(error);
  }
}