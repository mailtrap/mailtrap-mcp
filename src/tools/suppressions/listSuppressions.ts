import { requireClient } from "../../client";
import { ListSuppressionsRequest, Suppression } from "../../types/mailtrap";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";

async function listSuppressions({
  email,
  include_topic_unsubscriptions,
}: ListSuppressionsRequest = {}): Promise<ToolResponse> {
  try {
    const mailtrap = requireClient("suppressions");

    const options = {
      ...(email && { email }),
      ...(include_topic_unsubscriptions && { include_topic_unsubscriptions }),
    };

    const suppressions = (await mailtrap.suppressions.getList(
      Object.keys(options).length > 0 ? options : undefined
    )) as Suppression[] | null | undefined;

    if (!suppressions || suppressions.length === 0) {
      return buildSuccessResponse(
        email
          ? `No suppressions found matching email "${email}".`
          : "No suppressions in your Mailtrap account."
      );
    }

    const lines = suppressions.map((s) => {
      const details = [
        `ID: ${s.id}`,
        `type: ${s.type}`,
        `stream: ${s.sending_stream}`,
      ];
      if (s.subscription_topic_id != null) {
        details.push(`subscription topic: ${s.subscription_topic_id}`);
        if (s.domain_name) details.push(`domain: ${s.domain_name}`);
      }
      details.push(`created: ${s.created_at}`);
      return `• ${s.email} (${details.join(", ")})`;
    });

    return buildSuccessResponse(
      `Suppressions (${suppressions.length}):\n\n${lines.join("\n")}`
    );
  } catch (error) {
    return buildErrorResponse("list suppressions", error);
  }
}

export default listSuppressions;
