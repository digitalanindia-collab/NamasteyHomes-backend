import { Router } from "express";
import { publicListHighlights } from "../controllers/highlightController.js";

const router = Router();

router.get("/", publicListHighlights);

export default router;
