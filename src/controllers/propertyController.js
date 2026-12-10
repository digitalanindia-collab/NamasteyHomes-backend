import {
  listProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  updatePropertyStatus,
  deleteProperty,
} from "../services/propertyService.js";

import { AppError } from "../utils/AppError.js";

// Get ID from URL
function getId(req) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid ID", 400);
  }

  return id;
}

// 1. GET ALL PROPERTIES (ADMIN)
export async function adminListProperties(req, res, next) {
  try {
    const search = req.query.search || "";
    const status = req.query.status || "all";
    const categoryId = Number(req.query.category_id) || 0;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const currentPage = Math.max(page, 1);
    const perPage = Math.min(Math.max(limit, 1), 50);

    const result = await listProperties({
      search,
      status,
      categoryId,
      page: currentPage,
      limit: perPage,
    });

    res.json({
      success: true,
      data: result.properties,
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

// 2. GET ONE PROPERTY
export async function adminGetProperty(req, res, next) {
  try {
    const id = getId(req);

    const property = await getPropertyById(id);

    res.json({
      success: true,
      data: property,
    });
  } catch (error) {
    next(error);
  }
}

// 3. CREATE PROPERTY
export async function adminCreateProperty(req, res, next) {
  try {
    const data = req.body;

    const property = await createProperty(data);

    res.status(201).json({
      success: true,
      data: property,
    });
  } catch (error) {
    next(error);
  }
}

// 4. UPDATE PROPERTY
export async function adminUpdateProperty(req, res, next) {
  try {

    const id = getId(req);
    const data = req.body;

    const property = await updateProperty(id, data);

    res.json({
      success: true,
      data: property
    });

  } catch (error) {
    next(error);
  }
}


// 5. CHANGE PROPERTY STATUS
export async function adminUpdatePropertyStatus(req, res, next) {
  try {

    const id = getId(req);

    const property = await updatePropertyStatus(id, req.body.status);

    res.json({
      success: true,
      data: property
    });

  } catch (error) {
    next(error);
  }
}


// 6. DELETE PROPERTY
export async function adminDeleteProperty(req, res, next) {
  try {

    const id = getId(req);

    await deleteProperty(id);

    res.json({
      success: true,
      message: "Property deleted successfully"
    });

  } catch (error) {
    next(error);
  }
}
