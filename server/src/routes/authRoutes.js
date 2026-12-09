import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { loginSchema } from "../validators/authSchemas.js";
import * as authController from "../controllers/authController.js";

const router = Router();

router.post("/login", validate(loginSchema), authController.login);
router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);

export default router;
