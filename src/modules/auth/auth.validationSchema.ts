import {z} from 'zod'


export const signupSchema = z
  .object({
    name: z.string().min(3).max(30),
    email: z.string().email(),
    password: z.string().min(8),
    confirmPassword: z.string(),
    role: z.enum(
      ['student', 'instructor'],
      'role must be student or instructor',
    ),
    bio: z.string().min(10).optional(),
    gender: z.enum(['male', 'female', 'N/A'], 'Gender must be male or female or N/A').optional(),
  })
  .superRefine((val, ctx) => {
    if (val.password !== val.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        message: 'confirmPassword must match password',
        path: ['confirmPassword'],
      });
    }
  });