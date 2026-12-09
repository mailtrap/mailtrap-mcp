const listSuppressionsSchema = {
  type: "object",
  properties: {
    email: {
      type: "string",
      description:
        "Optional email filter. Returns suppressions matching this address.",
    },
    include_topic_unsubscriptions: {
      type: "boolean",
      description:
        "If true, also list `topic unsubscription` rows: contacts who unsubscribed from one subscription topic, each with its `subscription_topic_id`. Needs a token that can read contacts. These rows can't be deleted.",
    },
  },
  additionalProperties: false,
};

export default listSuppressionsSchema;
