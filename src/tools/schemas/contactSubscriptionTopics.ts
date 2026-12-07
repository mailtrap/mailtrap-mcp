/** A contact's subscription topic preferences, one entry per topic and domain. */
const contactSubscriptionTopicsParamSchema = {
  type: "array",
  items: {
    type: "object",
    properties: {
      subscription_topic_id: {
        type: "integer",
        minimum: 1,
        description: "Topic ID, as returned by list-subscription-topics.",
      },
      domain_id: {
        type: "integer",
        minimum: 1,
        description: "Domain ID, as returned by list-domains.",
      },
      status: {
        type: "string",
        enum: ["subscribed", "unsubscribed"],
        description: "The contact's status for this topic on this domain.",
      },
    },
    required: ["subscription_topic_id", "domain_id", "status"],
    additionalProperties: false,
  },
  description:
    "Subscription topic preferences to set, one entry per topic and domain. Topic and domain pairs left out keep their status. Fails with a 422 on an account without Subscription Topics.",
};

export default contactSubscriptionTopicsParamSchema;
