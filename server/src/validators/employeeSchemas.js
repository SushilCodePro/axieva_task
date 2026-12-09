import { z } from "zod";

// "emp003" also works, we store codes in upper case
export const employeeCodeParamSchema = z.strictObject({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^EMP\d{3,}$/, "Invalid employee code"),
});

// hr can change only these, role / email / code are not editable here
export const updateEmployeeSchema = z
  .strictObject({
    department: z.string().trim().min(1).max(50).optional(),
    designation: z.string().trim().min(1).max(50).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((body) => Object.keys(body).length > 0, "Send at least one field");
