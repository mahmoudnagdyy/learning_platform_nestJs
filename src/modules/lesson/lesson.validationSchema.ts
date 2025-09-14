import z from "zod";



export const addLessonSchema = z.object({
    title: z.string().min(3).max(20),
    content: z.string().min(3),
    videoUrl: z.url(),
    resources: z.array(z.object({
        type: z.enum(['pdf', 'link'], 'type must be pdf or link only'),
        url: z.url()
    })),
    courseId: z.string()
})



export const updateLessonSchema = z.object({
  title: z.string().min(5).max(20).optional(),
  content: z.string().min(5).optional(),
  videoUrl: z.url().optional(),
  resources: z
    .array(
      z.object({
        type: z.enum(['pdf', 'link'], 'type must be pdf or link only'),
        url: z.url(),
      }),
    )
    .optional(),
});