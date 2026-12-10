import { listPublishedProperties } from "../services/publicPropertyService.js";

// GET PUBLISHED PROPERTIES (PUBLIC WEBSITE)
export async function publicListProperties(req, res, next) {
  try {
    const featured = req.query.featured === "1" ? 1 : 0;
    const categorySlug = String(req.query.category || "");
    const sort = req.query.sort || "newest";
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 24);

    const result = await listPublishedProperties({
      featured,
      categorySlug,
      sort,
      page,
      limit,
    });

    res.json({
      success: true,
      data: result.properties,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}
