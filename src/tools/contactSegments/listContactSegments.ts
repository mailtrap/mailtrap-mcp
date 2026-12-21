import { requireClient } from "../../client";
import {
  ContactSegmentListResponse,
  ListContactSegmentsRequest,
} from "../../types/mailtrap";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";
import { listContactSegmentsZod } from "./schemas/listContactSegments";

async function listContactSegments(raw: unknown): Promise<ToolResponse> {
  try {
    const parsed = listContactSegmentsZod.safeParse(raw ?? {});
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

    const mailtrap = requireClient("contact segments");

    // TODO: drop the cast after bumping mailtrap to the release that ships contactSegments.getList
    const { contactSegments } = mailtrap as unknown as {
      contactSegments: {
        getList(
          params?: ListContactSegmentsRequest
        ): Promise<ContactSegmentListResponse>;
      };
    };

    const response = (await contactSegments.getList(
      Object.keys(params).length > 0 ? params : undefined
    )) as ContactSegmentListResponse | null | undefined;

    const segments = response?.data ?? [];

    if (segments.length === 0) {
      return buildSuccessResponse(
        params.token != null && params.token > 1
          ? `No contact segments on page ${params.token}.`
          : "No contact segments in your Mailtrap account."
      );
    }

    return buildSuccessResponse(JSON.stringify(response, null, 2));
  } catch (error) {
    return buildErrorResponse("list contact segments", error);
  }
}

export default listContactSegments;
