import { z } from "zod";

const listSubscriptionTopicsSchema = {
  type: "object",
  properties: {
    token: {
      type: "integer",
      minimum: 1,
      description:
        "Page number to retrieve (page-token pagination). Defaults to `1`.",
    },
    per_page: {
      type: "integer",
      minimum: 1,
      maximum: 100,
      description: "Number of topics per page. Defaults to 50, maximum 100.",
    },
  },
  required: [],
  additionalProperties: false,
};

export const listSubscriptionTopicsZod = z
  .object({
    token: z.number().int().min(1).optional(),
    per_page: z.number().int().min(1).max(100).optional(),
  })
  .strict();

export default listSubscriptionTopicsSchema;
