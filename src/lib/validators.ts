import { z } from "zod";

export const eventTypeEnum = z.enum(["BINARY", "MULTI", "RANGE"]);

export const proposeEventSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  categoryId: z.string().uuid(),
  type: eventTypeEnum,
  resolutionCriteria: z.string().min(1),
  closesAt: z.string().datetime(),
  resolvesAt: z.string().datetime().optional(),
  options: z
    .array(
      z.object({
        label: z.string().min(1).max(255),
        sortOrder: z.number().int().min(0),
      })
    )
    .min(2)
    .max(10)
    .optional(),
});

export const placeBetSchema = z.object({
  eventId: z.string().uuid(),
  optionId: z.string().uuid(),
  amount: z.number().int().min(10),
});

export const eventListQuerySchema = z.object({
  status: z.enum(["ACTIVE", "CLOSED", "RESOLVED", "PROPOSED"]).optional(),
  categoryId: z.string().uuid().optional(),
  type: eventTypeEnum.optional(),
});

export const createCommentSchema = z.object({
  content: z.string().min(1).max(2000),
  parentId: z.string().uuid().optional(),
});

export const updateCommentSchema = z.object({
  content: z.string().min(1).max(2000),
});

export const purchasePointsSchema = z.object({
  amount: z.number().int().min(100).max(10000),
});
