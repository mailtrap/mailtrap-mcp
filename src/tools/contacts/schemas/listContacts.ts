import { z } from "zod";

const listContactsSchema = {
  type: "object",
  properties: {
    list_id: {
      type: "integer",
      minimum: 1,
      description:
        "Return only contacts in this contact list, as returned by list-contact-lists.",
    },
    segment_id: {
      type: "integer",
      minimum: 1,
      description:
        "Return only contacts that match this contact segment, unsubscribed ones included. Segment IDs come from list-contact-segments.",
    },
    status: {
      type: "string",
      enum: ["subscribed", "unsubscribed"],
      description: "Return only contacts with this subscription status.",
    },
    email: {
      type: "string",
      description:
        'Return only contacts whose email contains this text (case-insensitive), e.g. "john@".',
    },
    per_page: {
      type: "integer",
      minimum: 1,
      maximum: 50,
      description: "Number of contacts per page. Defaults to 25, maximum 50.",
    },
    token: {
      type: "string",
      description:
        "Cursor of the page to fetch: the `next_token` of the previous response. Omit it for the first page.",
    },
  },
  required: [],
  additionalProperties: false,
};

export const listContactsZod = z
  .object({
    list_id: z.number().int().min(1).optional(),
    segment_id: z.number().int().min(1).optional(),
    status: z.enum(["subscribed", "unsubscribed"]).optional(),
    email: z.string().optional(),
    per_page: z.number().int().min(1).max(50).optional(),
    token: z.string().optional(),
  })
  .strict();

export default listContactsSchema;
