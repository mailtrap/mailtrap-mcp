import { z } from "zod";

const getContactSegmentSchema = {
  type: "object",
  properties: {
    segment_id: {
      type: "number",
      description: "ID of the contact segment to fetch.",
    },
  },
  required: ["segment_id"],
  additionalProperties: false,
};

export const getContactSegmentZod = z
  .object({
    segment_id: z.number(),
  })
  .strict();

export default getContactSegmentSchema;
