import {
  listAmenities,
  getAmenityById,
  createAmenity,
  updateAmenity,
  deleteAmenity,
} from "../services/amenityService.js";

import { AppError } from "../utils/AppError.js";

// Get ID from URL
function getId(req) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid ID", 400);
  }

  return id;
}

// 1. GET ALL AMENITIES (ADMIN)
export async function adminListAmenities(req, res, next) {
  try {
    const search = req.query.search || "";
    const status = req.query.status || "all";
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const currentPage = Math.max(page, 1);
    const perPage = Math.min(Math.max(limit, 1), 100);

    const result = await listAmenities({
      search,
      status,
      page: currentPage,
      limit: perPage,
    });

    res.json({
      success: true,
      data: result.amenities,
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

// 2. GET ONE AMENITY
export async function adminGetAmenity(req, res, next) {
  try {
    const amenity = await getAmenityById(getId(req));

    res.json({
      success: true,
      data: amenity,
    });
  } catch (error) {
    next(error);
  }
}

// 3. CREATE AMENITY
export async function adminCreateAmenity(req, res, next) {
  try {
    const amenity = await createAmenity(req.body);

    res.status(201).json({
      success: true,
      data: amenity,
    });
  } catch (error) {
    next(error);
  }
}

// 4. UPDATE AMENITY
export async function adminUpdateAmenity(req, res, next) {
  try {
    const amenity = await updateAmenity(getId(req), req.body);

    res.json({
      success: true,
      data: amenity,
    });
  } catch (error) {
    next(error);
  }
}

// 5. DELETE AMENITY
export async function adminDeleteAmenity(req, res, next) {
  try {
    await deleteAmenity(getId(req));

    res.json({
      success: true,
      message: "Amenity deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}
