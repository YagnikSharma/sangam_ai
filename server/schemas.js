// JSON shapes Claude must return (enforced with structured outputs, then validated again by the app code).
import { z } from 'zod'

export const AnswerSchema = z.object({
  notSure: z.boolean(),
  segments: z.array(z.object({ sourceId: z.string(), text: z.string() })),
})
export const TripSchema = z.object({
  city: z.string(), days: z.number().int(), travellers: z.number().int(), budget: z.number().int(),
  elders: z.boolean(), kids: z.boolean(), wheelchair: z.boolean(),
})
export const PlaceSchema = z.object({
  poiId: z.string().nullable(), top3: z.array(z.string()), confidence: z.number(),
})
