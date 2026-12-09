import { z } from "zod";

const email = z.string().trim().max(254).pipe(z.email("Invalid email"));

// login doesn't check password rules, only that something was sent
export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1, "Password is required").max(200),
});
