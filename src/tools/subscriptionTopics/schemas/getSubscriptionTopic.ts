const getSubscriptionTopicSchema = {
  type: "object",
  properties: {
    subscription_topic_id: {
      type: "integer",
      minimum: 1,
      description:
        "Unique identifier of the subscription topic to fetch, as returned by list-subscription-topics.",
    },
  },
  required: ["subscription_topic_id"],
  additionalProperties: false,
};

export default getSubscriptionTopicSchema;
