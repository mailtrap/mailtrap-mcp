import contactSegmentConditionsParamSchema from "./conditions";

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
        "Groups of `{ name, operator, value }` conditions. A contact matches when it matches every condition of at least one group. Left out, the segment has no conditions. See the Contact Segments section of the Mailtrap API docs for the fields, operators and values.",
    },
  },
  required: ["name"],
  additionalProperties: false,
};

export default createContactSegmentSchema;
