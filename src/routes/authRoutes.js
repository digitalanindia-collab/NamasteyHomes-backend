import { Router } from "express";
import { login, logout, me } from "../controllers/authcontroller.js";
import { validate } from "../middleware/validate.js";
import { loginLimiter } from "../middleware/rateLimiter.js";
import { protect } from "../middleware/authMiddleware.js";
import { loginSchema } from "../validators/authValidator.js";

const router = Router();

router.post("/login", loginLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me",protect, me)

export default router;
