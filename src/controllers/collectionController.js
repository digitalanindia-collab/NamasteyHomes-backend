import {
  listCollections,
  getCollectionById,
  createCollection,
  updateCollection,
  deleteCollection,
  reorderCollections,
  setCollectionProperties,
} from "../services/collectionService.js";

import { AppError } from "../utils/AppError.js";

// Get ID from URL
function getId(req) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid ID", 400);
  }

  return id;
}

// 1. GET ALL COLLECTIONS (ADMIN)
export async function adminListCollections(req, res, next) {
  try {
    const collections = await listCollections();

    res.json({
      success: true,
      data: collections,
    });
  } catch (error) {
    next(error);
  }
}

// 2. GET ONE COLLECTION
export async function adminGetCollection(req, res, next) {
  try {
    const collection = await getCollectionById(getId(req));

    res.json({
      success: true,
      data: collection,
    });
  } catch (error) {
    next(error);
  }
}

// 3. CREATE COLLECTION
export async function adminCreateCollection(req, res, next) {
  try {
    const collection = await createCollection(req.body);

    res.status(201).json({
      success: true,
      data: collection,
    });
  } catch (error) {
    next(error);
  }
}

// 4. UPDATE COLLECTION
export async function adminUpdateCollection(req, res, next) {
  try {
    const collection = await updateCollection(getId(req), req.body);

    res.json({
      success: true,
      data: collection,
    });
  } catch (error) {
    next(error);
  }
}

// 5. DELETE COLLECTION
export async function adminDeleteCollection(req, res, next) {
  try {
    await deleteCollection(getId(req));

    res.json({
      success: true,
      message: "Collection deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

// 6. CHANGE ORDER OF COLLECTIONS
export async function adminReorderCollections(req, res, next) {
  try {
    const collections = await reorderCollections(req.body.collection_ids);

    res.json({
      success: true,
      data: collections,
    });
  } catch (error) {
    next(error);
  }
}

// 7. SET PROPERTIES OF A COLLECTION
export async function adminSetCollectionProperties(req, res, next) {
  try {
    const collection = await setCollectionProperties(
      getId(req),
      req.body.property_ids,
    );

    res.json({
      success: true,
      data: collection,
    });
  } catch (error) {
    next(error);
  }
}
