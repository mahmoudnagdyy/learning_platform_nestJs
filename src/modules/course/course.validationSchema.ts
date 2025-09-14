import {z} from 'zod'

export const addCourseSchema = z.object({
  title: z.string().min(3).max(20),
  description: z.string().min(10).optional(),
  category: z.string().min(5),
  price: z.coerce.number().positive('Price must be a positive number'),
});


export const updateCourseSchema = z.object({
  title: z.string().min(3).max(20).optional(),
  description: z.string().min(10).optional(),
  category: z.string().min(5).optional(),
  price: z.coerce.number().positive('Price must be a positive number').optional(),
});

