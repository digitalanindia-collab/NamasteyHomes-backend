import { Router } from "express";
import { publicListSections } from "../controllers/homepageSectionController.js";

const router = Router();

router.get("/", publicListSections);

export default router;
