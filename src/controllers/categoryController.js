import fs from "node:fs";
import {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  listActiveCategories,
  updateCategoryImage,
} from "../services/categoryService.js";

import { AppError } from "../utils/AppError.js";

// Get ID from URL
function getId(req) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid ID", 400);
  }

  return id;
}

// 1. GET ALL CATEGORIES (ADMIN)
export async function adminListCategories(req, res, next) {
  try {
    // Get search, status, page and limit from URL
    const search = req.query.search || "";
    const status = req.query.status || "all";
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    // Make sure page and limit are valid
    const currentPage = Math.max(page, 1);
    const perPage = Math.min(Math.max(limit, 1), 12);

    // Call service function
    const result = await listCategories({
      search,
      status,
      page: currentPage,
      limit: perPage,
    });

    // Send response
    res.json({
      success: true,
      data: result.categories,
      pagination: {
        page: currentPage,
        limit: perPage,
        total: result.total,
        totalPages: Math.ceil(result.total / perPage),
      },
    });
  } catch (error) {
    next(error);
  }
}

// 2. GET ONE CATEGORY
export async function adminGetCategory(req, res, next) {
  try {
    const id = getId(req);

    const category = await getCategoryById(id);

    res.json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

// 3. CREATE CATEGORY
export async function adminCreateCategory(req, res, next) {
  try {
    const data = req.body;

    const category = await createCategory(data);

    res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

// 4. UPDATE CATEGORY
export async function adminUpdateCategory(req, res, next) {
  try {
    const id = getId(req);
    const data = req.body;

    const category = await updateCategory(id, data);

    res.json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

// 5. DELETE CATEGORY
export async function adminDeleteCategory(req, res, next) {
  try {
    const id = getId(req);

    await deleteCategory(id);

    res.json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

// 6. GET ACTIVE CATEGORIES (PUBLIC WEBSITE)
export async function publicListCategories(req, res, next) {
  try {
    const categories = await listActiveCategories();

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}

// 7. UPLOAD CATEGORY IMAGE
export async function adminUploadCategoryImage(req, res, next) {
  try {
    const id = getId(req);

    if (!req.file) {
      throw new AppError("Please choose an image", 400);
    }

    const imageUrl = "/uploads/categories/" + req.file.filename;

    const category = await updateCategoryImage(id, imageUrl);

    res.json({
      success: true,
      data: category
    });

  } catch (error) {
    // If something failed, remove the file that was just uploaded
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    next(error);
  }
}
