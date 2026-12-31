import { z } from 'zod';

const email = z
  .email()
  .max(254)
  .transform((value) => value.toLowerCase());
// Length beats complexity rules; the max stops huge inputs from being hashed.
const password = z.string().min(12).max(128);
export const tenantSlugSchema = z
  .string()
  .min(3)
  .max(40)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'lowercase letters, digits and single dashes',
  );

export const registerSchema = z.object({
  companyName: z.string().trim().min(2).max(80),
  tenantSlug: tenantSlugSchema,
  name: z.string().trim().min(1).max(80),
  email,
  password,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(128),
  /** Only needed when the user belongs to several tenants. */
  tenantSlug: tenantSlugSchema.optional(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1).max(512),
});

export const tokenPairSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  /** Access token lifetime in seconds. */
  expiresIn: z.number().int().positive(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type TokenPair = z.infer<typeof tokenPairSchema>;
