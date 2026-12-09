import { requireClient } from "../../client";
import { GetSubscriptionTopicRequest } from "../../types/mailtrap";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";

async function getSubscriptionTopic({
  subscription_topic_id,
}: GetSubscriptionTopicRequest): Promise<ToolResponse> {
  try {
    const mailtrap = requireClient("subscription topics", {
      requireAccountId: false,
    });

    const response = await mailtrap.subscriptionTopics.get(
      subscription_topic_id
    );

    return buildSuccessResponse(JSON.stringify(response.data, null, 2));
  } catch (error) {
    return buildErrorResponse("get subscription topic", error);
  }
}

export default getSubscriptionTopic;
