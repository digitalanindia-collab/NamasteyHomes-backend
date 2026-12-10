import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  uploadCategoryImage,
  uploadPropertyImages,
} from "../middleware/uploadImage.js";
import { getDashboard } from "../controllers/dashboardController.js";
import {
  adminListCategories,
  adminGetCategory,
  adminCreateCategory,
  adminUpdateCategory,
  adminDeleteCategory,
  adminUploadCategoryImage,
} from "../controllers/categoryController.js";
import {
  adminListProperties,
  adminGetProperty,
  adminCreateProperty,
  adminUpdateProperty,
  adminUpdatePropertyStatus,
  adminDeleteProperty,
} from "../controllers/propertyController.js";
import {
  adminListImages,
  adminUploadImages,
  adminDeleteImage,
  adminUpdateImageCaption,
  adminSetPrimaryImage,
  adminReorderImages,
} from "../controllers/propertyImageController.js";
import {
  adminListAmenities,
  adminGetAmenity,
  adminCreateAmenity,
  adminUpdateAmenity,
  adminDeleteAmenity,
} from "../controllers/amenityController.js";
import {
  adminListHighlights,
  adminGetHighlight,
  adminCreateHighlight,
  adminUpdateHighlight,
  adminDeleteHighlight,
} from "../controllers/highlightController.js";
import {
  adminListSections,
  adminUpdateSection,
  adminReorderSections,
} from "../controllers/homepageSectionController.js";
import {
  adminListCollections,
  adminGetCollection,
  adminCreateCollection,
  adminUpdateCollection,
  adminDeleteCollection,
  adminReorderCollections,
  adminSetCollectionProperties,
} from "../controllers/collectionController.js";
import { categorySchema } from "../validators/categoryValidator.js";
import {
  propertySchema,
  propertyStatusSchema,
} from "../validators/propertyValidator.js";
import {
  imageCaptionSchema,
  imageOrderSchema,
} from "../validators/propertyImageValidator.js";
import { amenitySchema } from "../validators/amenityValidator.js";
import { highlightSchema } from "../validators/highlightValidator.js";
import {
  sectionSchema,
  sectionOrderSchema,
} from "../validators/homepageSectionValidator.js";
import {
  collectionSchema,
  collectionOrderSchema,
  collectionPropertiesSchema,
} from "../validators/collectionValidator.js";

const router = Router();

// Every route in this file requires a logged-in admin
router.use(protect);

router.get("/dashboard", getDashboard);

router.get("/categories", adminListCategories);
router.get("/categories/:id", adminGetCategory);
router.post("/categories", validate(categorySchema), adminCreateCategory);
router.put("/categories/:id", validate(categorySchema), adminUpdateCategory);
router.delete("/categories/:id", adminDeleteCategory);
router.post(
  "/categories/:id/image",
  uploadCategoryImage,
  adminUploadCategoryImage,
);

router.get("/properties", adminListProperties);
router.get("/properties/:id", adminGetProperty);
router.post("/properties", validate(propertySchema), adminCreateProperty);
router.put("/properties/:id", validate(propertySchema), adminUpdateProperty);
router.patch(
  "/properties/:id/status",
  validate(propertyStatusSchema),
  adminUpdatePropertyStatus,
);
router.delete("/properties/:id", adminDeleteProperty);

router.get("/properties/:id/images", adminListImages);
router.post("/properties/:id/images", uploadPropertyImages, adminUploadImages);
router.put(
  "/properties/:id/images/order",
  validate(imageOrderSchema),
  adminReorderImages,
);

router.patch(
  "/images/:imageId",
  validate(imageCaptionSchema),
  adminUpdateImageCaption,
);
router.patch("/images/:imageId/primary", adminSetPrimaryImage);
router.delete("/images/:imageId", adminDeleteImage);

router.get("/amenities", adminListAmenities);
router.get("/amenities/:id", adminGetAmenity);
router.post("/amenities", validate(amenitySchema), adminCreateAmenity);
router.put("/amenities/:id", validate(amenitySchema), adminUpdateAmenity);
router.delete("/amenities/:id", adminDeleteAmenity);

router.get("/highlights", adminListHighlights);
router.get("/highlights/:id", adminGetHighlight);
router.post("/highlights", validate(highlightSchema), adminCreateHighlight);
router.put("/highlights/:id", validate(highlightSchema), adminUpdateHighlight);
router.delete("/highlights/:id", adminDeleteHighlight);

router.get("/homepage-sections", adminListSections);
router.put(
  "/homepage-sections/order",
  validate(sectionOrderSchema),
  adminReorderSections,
);
router.put(
  "/homepage-sections/:id",
  validate(sectionSchema),
  adminUpdateSection,
);

router.get("/collections", adminListCollections);
router.put(
  "/collections/order",
  validate(collectionOrderSchema),
  adminReorderCollections,
);
router.get("/collections/:id", adminGetCollection);
router.post("/collections", validate(collectionSchema), adminCreateCollection);
router.put(
  "/collections/:id",
  validate(collectionSchema),
  adminUpdateCollection,
);
router.delete("/collections/:id", adminDeleteCollection);
router.put(
  "/collections/:id/properties",
  validate(collectionPropertiesSchema),
  adminSetCollectionProperties,
);

export default router;
