import { requireClient } from "../../client";
import { SubscriptionTopicListResponse } from "../../types/mailtrap";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";
import { listSubscriptionTopicsZod } from "./schemas/listSubscriptionTopics";

async function listSubscriptionTopics(raw: unknown): Promise<ToolResponse> {
  try {
    const parsed = listSubscriptionTopicsZod.safeParse(raw ?? {});
    if (!parsed.success) {
      const msg = parsed.error.issues
        .map((e) => `${e.path.join(".")}: ${e.message}`)
        .join("; ");
      return {
        content: [{ type: "text", text: `Invalid input: ${msg}` }],
        isError: true,
      };
    }

    const params = parsed.data;

    const mailtrap = requireClient("subscription topics", {
      requireAccountId: false,
    });

    const response = (await mailtrap.subscriptionTopics.getList(
      Object.keys(params).length > 0 ? params : undefined
    )) as SubscriptionTopicListResponse | null | undefined;

    const topics = response?.data ?? [];

    if (topics.length === 0) {
      return buildSuccessResponse(
        "No subscription topics in your Mailtrap account."
      );
    }

    return buildSuccessResponse(JSON.stringify(response, null, 2));
  } catch (error) {
    return buildErrorResponse("list subscription topics", error);
  }
}

export default listSubscriptionTopics;
