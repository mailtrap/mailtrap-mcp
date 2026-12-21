import { z } from "zod";

import contactSegmentConditionsParamSchema, {
  contactSegmentConditionsZod,
} from "./conditions";

const updateContactSegmentSchema = {
  type: "object",
  properties: {
    segment_id: {
      type: "number",
      description: "ID of the contact segment to update.",
    },
    name: {
      type: "string",
      description:
        "New name for the contact segment. Must be unique in the account.",
    },
    conditions: {
      ...contactSegmentConditionsParamSchema,
      description:
        "Replaces all conditions; an empty array removes them. Groups of `{ name, operator, value }` conditions: a contact matches when it matches every condition of at least one group.",
    },
  },
  required: ["segment_id"],
  additionalProperties: false,
  description:
    "At least one of `name` or `conditions` must be provided. Fields left out are unchanged.",
};

export const updateContactSegmentZod = z
  .object({
    segment_id: z.number(),
    name: z.string().optional(),
    conditions: contactSegmentConditionsZod.optional(),
  })
  .strict()
  .refine(
    ({ segment_id: _segmentId, ...updates }) => Object.keys(updates).length > 0,
    { message: "Provide at least one field to update." }
  );

export default updateContactSegmentSchema;
