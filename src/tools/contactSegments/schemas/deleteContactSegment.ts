import { z } from "zod";

const deleteContactSegmentSchema = {
  type: "object",
  properties: {
    segment_id: {
      type: "number",
      description: "ID of the contact segment to delete.",
    },
  },
  required: ["segment_id"],
  additionalProperties: false,
};

export const deleteContactSegmentZod = z
  .object({
    segment_id: z.number(),
  })
  .strict();

export default deleteContactSegmentSchema;
