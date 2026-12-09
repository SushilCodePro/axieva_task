import { Router } from "express";
import { authenticate, requirePermission, requireSelfOrAny } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { PERMISSIONS } from "../config/permissions.js";
import { employeeCodeParamSchema, updateEmployeeSchema } from "../validators/employeeSchemas.js";
import * as employeeController from "../controllers/employeeController.js";

const router = Router();

// every employee route needs a logged-in user
router.use(authenticate);

router.get("/", requirePermission(PERMISSIONS.EMP_LIST), employeeController.list);
router.get("/me", requirePermission(PERMISSIONS.EMP_READ_OWN), employeeController.getMe);
router.get("/:code", validate(employeeCodeParamSchema, "params"), requireSelfOrAny, employeeController.getByCode);
router.patch(
  "/:code",
  requirePermission(PERMISSIONS.EMP_MANAGE),
  validate(employeeCodeParamSchema, "params"),
  validate(updateEmployeeSchema),
  employeeController.update
);

export default router;
