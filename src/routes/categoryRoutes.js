import { Router } from "express";
import { publicListCategories } from "../controllers/categoryController.js";

const router = Router();

router.get("/", publicListCategories);

export default router;
