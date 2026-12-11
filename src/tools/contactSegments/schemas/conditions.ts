/**
 * A contact segment's conditions: groups of `{ name, operator, value }`. Not
 * checked here: the API answers 422 and says which group and condition is wrong.
 */
const contactSegmentConditionsParamSchema = {
  type: "array",
  items: {
    type: "array",
    items: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description:
            "Field to match, e.g. `email`, `list_ids`, `contact_events`, or `fields.<merge_tag>`.",
        },
        operator: {
          type: "string",
          description:
            "Operator the field allows, e.g. `equal` or `ci_contain`.",
        },
        value: {
          description:
            "Depends on the operator: a string, a number, a list, `null`, or the inner conditions of a `contact_events` condition.",
        },
      },
      required: ["name", "operator"],
    },
  },
};

export default contactSegmentConditionsParamSchema;
