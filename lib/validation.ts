import { z } from "zod";

export const bucketEnum = z.enum(["PRIORITY", "SHOULD_COULD"]);
export const statusEnum = z.enum(["NOT_STARTED", "ON", "DONE"]);
export const energyEnum = z.enum(["LOW", "MEDIUM", "HIGH"]);
export const contextEnum = z.enum(["HOME", "UNI", "ERRANDS", "COMPUTER", "PHONE", "ANYWHERE"]);

export const taskCreateSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  bucket: bucketEnum.optional(),
  status: statusEnum.optional(),
  start: z.string().datetime().optional().nullable(),
  durationMin: z.number().int().positive().optional().nullable(),
  energy: energyEnum.optional().nullable(),
  context: contextEnum.optional().nullable(),
  tags: z.array(z.string()).optional(),
  date: z.string().datetime(),
});

export const taskUpdateSchema = taskCreateSchema.partial().extend({
  title: z.string().min(1).optional(),
  date: z.string().datetime().optional(),
});

export const noteCreateSchema = z.object({
  title: z.string().min(1),
  body: z.string().optional().nullable(),
  date: z.string().datetime(),
  taskId: z.string().optional().nullable(),
});

export const noteUpdateSchema = noteCreateSchema.partial().extend({
  title: z.string().min(1).optional(),
  date: z.string().datetime().optional(),
});

export const dumpCreateSchema = z.object({
  title: z.string().min(1),
  notes: z.string().optional().nullable(),
  date: z.string().datetime(),
});
