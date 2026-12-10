import {
  listSections,
  updateSection,
  reorderSections,
  listActiveSections,
} from "../services/homepageSectionService.js";

import { AppError } from "../utils/AppError.js";

// Get ID from URL
function getId(req) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid ID", 400);
  }

  return id;
}

// 1. GET ALL SECTIONS (ADMIN)
export async function adminListSections(req, res, next) {
  try {
    const sections = await listSections();

    res.json({
      success: true,
      data: sections,
    });
  } catch (error) {
    next(error);
  }
}

// 2. UPDATE SECTION
export async function adminUpdateSection(req, res, next) {
  try {
    const section = await updateSection(getId(req), req.body);

    res.json({
      success: true,
      data: section,
    });
  } catch (error) {
    next(error);
  }
}

// 3. CHANGE ORDER
export async function adminReorderSections(req, res, next) {
  try {
    const sections = await reorderSections(req.body.section_ids);

    res.json({
      success: true,
      data: sections,
    });
  } catch (error) {
    next(error);
  }
}

// 4. GET ACTIVE SECTIONS (PUBLIC WEBSITE)
export async function publicListSections(req, res, next) {
  try {

    const sections = await listActiveSections();

    res.json({
      success: true,
      data: sections
    });

  } catch (error) {
    next(error);
  }
}
