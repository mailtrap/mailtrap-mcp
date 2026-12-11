import contactSegmentConditionsParamSchema from "./conditions";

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
        "Replaces all conditions; an empty array removes them. Groups of `{ name, operator, value }` conditions: a contact matches when it matches every condition of at least one group. See the Contact Segments section of the Mailtrap API docs for the fields, operators and values.",
    },
  },
  required: ["segment_id"],
  additionalProperties: false,
  description: "Fields left out are unchanged.",
};

export default updateContactSegmentSchema;
