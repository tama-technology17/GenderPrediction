import { z } from "zod";

/**
 * Zod schema for name validation
 */
const nameSchema = z
  .string({
    required_error: "Name is required",
    invalid_type_error: "Name must be a string",
  })
  .min(2, "Name must be at least 2 characters")
  .max(30, "Name must not exceed 30 characters")
  .regex(
    /^[a-zA-Z\s]+$/,
    "Name must contain only letters and spaces"
  )
  .transform((val) => val.trim());

/**
 * Validate query parameter middleware
 */
export function validateNameQuery(req, res, next) {
  try {
    const result = nameSchema.safeParse(req.query.name);

    if (!result.success) {
      const message = result.error.errors[0]?.message || "Invalid name";
      return res.status(400).json({
        success: false,
        message,
      });
    }

    req.validatedName = result.data;
    next();
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid name",
    });
  }
}
