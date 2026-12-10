import {
  listHighlights,
  getHighlightById,
  createHighlight,
  updateHighlight,
  deleteHighlight,
  listActiveHighlights,
} from "../services/highlightService.js";

import { AppError } from "../utils/AppError.js";

// Get ID from URL
function getId(req) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid ID", 400);
  }

  return id;
}

// 1. GET ALL HIGHLIGHTS (ADMIN)
export async function adminListHighlights(req, res, next) {
  try {
    const search = req.query.search || "";
    const status = req.query.status || "all";
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const currentPage = Math.max(page, 1);
    const perPage = Math.min(Math.max(limit, 1), 100);

    const result = await listHighlights({
      search,
      status,
      page: currentPage,
      limit: perPage,
    });

    res.json({
      success: true,
      data: result.highlights,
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

// 2. GET ONE HIGHLIGHT
export async function adminGetHighlight(req, res, next) {
  try {
    const highlight = await getHighlightById(getId(req));

    res.json({
      success: true,
      data: highlight,
    });
  } catch (error) {
    next(error);
  }
}

// 3. CREATE HIGHLIGHT
export async function adminCreateHighlight(req, res, next) {
  try {
    const highlight = await createHighlight(req.body);

    res.status(201).json({
      success: true,
      data: highlight,
    });
  } catch (error) {
    next(error);
  }
}

// 4. UPDATE HIGHLIGHT
export async function adminUpdateHighlight(req, res, next) {
  try {
    const highlight = await updateHighlight(getId(req), req.body);

    res.json({
      success: true,
      data: highlight,
    });
  } catch (error) {
    next(error);
  }
}

// 5. DELETE HIGHLIGHT
export async function adminDeleteHighlight(req, res, next) {
  try {
    await deleteHighlight(getId(req));

    res.json({
      success: true,
      message: "Highlight deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

// 6. GET ACTIVE HIGHLIGHTS (PUBLIC WEBSITE)
export async function publicListHighlights(req, res, next) {
  try {

    const highlights = await listActiveHighlights();

    res.json({
      success: true,
      data: highlights
    });

  } catch (error) {
    next(error);
  }
}