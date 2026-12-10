import { Router } from "express";
import { publicListProperties } from "../controllers/publicPropertyController.js";

const router = Router();

router.get("/", publicListProperties);

export default router;
