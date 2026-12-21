import { z } from "zod";

import contactSegmentConditionsParamSchema, {
  contactSegmentConditionsZod,
} from "./conditions";

const createContactSegmentSchema = {
  type: "object",
  properties: {
    name: {
      type: "string",
      description:
        "Name for the new contact segment. Must be unique in the account.",
    },
    conditions: {
      ...contactSegmentConditionsParamSchema,
      description:
        "Groups of `{ name, operator, value }` conditions. A contact matches when it matches every condition of at least one group. Left out, the segment has no conditions.",
    },
  },
  required: ["name"],
  additionalProperties: false,
};

export const createContactSegmentZod = z
  .object({
    name: z.string(),
    conditions: contactSegmentConditionsZod.optional(),
  })
  .strict();

export default createContactSegmentSchema;
