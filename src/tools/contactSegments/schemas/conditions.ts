import { z } from "zod";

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
            "Field to match: `email` (text), `created_at` (date), `list_ids`, `contact_events`, or a custom field as `fields.<merge_tag>`. list-contact-fields gives the merge tag and data type of custom fields.",
        },
        operator: {
          type: "string",
          description: [
            "Operators each field type allows; any other gets a 422.",
            "Text: `equal`, `not_equal`, `ci_contain`, `ci_not_contain`, `starts_with`, `ends_with`, `empty`, `not_empty`.",
            "Number: `equal`, `not_equal`, `greater_than`, `greater_than_equal`, `less_than`, `less_than_equal`, `empty`, `not_empty`.",
            "Boolean: `is_true`, `is_false`, `empty`, `not_empty`.",
            "Date: `equal`, `not_equal`, `greater_than`, `less_than`, `between`, `within_last_day`, `not_within_last_day`, `empty`, `not_empty` (`created_at` has all but `empty` and `not_empty`).",
            "`list_ids`: `equal`, `not_equal`.",
            "`contact_events`: `nested_contain` (has the event), `nested_not_contain` (doesn't have it).",
          ].join(" "),
        },
        value: {
          description: [
            "`null` for `empty`, `not_empty`, `is_true` and `is_false`.",
            "Otherwise a string for text, a number for numbers, a `YYYY-MM-DD` date for dates,",
            "two dates `[from, to]` for `between`, a whole number of days for `within_last_day` and `not_within_last_day`,",
            "and a list of contact list IDs for `list_ids`.",
            "For `contact_events`, three inner conditions in this order:",
            '`{ "name": "event_type", "operator": "equal", "value": "delivery" | "open" | "click" | "soft_bounce" }`,',
            '`{ "name": "campaign_id", "operator": "optional_equal", "value": <campaign ID, or null for any campaign> }`,',
            '`{ "name": "created_at", "operator": "within_last_day" | "equal" | "less_than" | "greater_than" | "between" | "exist", "value": <as for a date; null for exist> }`.',
            "Example, contacts that opened any campaign in the last 30 days:",
            '`{ "name": "contact_events", "operator": "nested_contain", "value": [{ "name": "event_type", "operator": "equal", "value": "open" }, { "name": "campaign_id", "operator": "optional_equal", "value": null }, { "name": "created_at", "operator": "within_last_day", "value": 30 }] }`.',
          ].join(" "),
        },
      },
      required: ["name", "operator"],
    },
  },
};

/**
 * Only the outer list is checked here. The API checks every group and
 * condition and says which one is wrong, so they are sent as given.
 */
export const contactSegmentConditionsZod = z.array(z.unknown());

export default contactSegmentConditionsParamSchema;
