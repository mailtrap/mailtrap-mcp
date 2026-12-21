import { requireClient } from "../../client";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";
import { deleteContactSegmentZod } from "./schemas/deleteContactSegment";

async function deleteContactSegment(raw: unknown): Promise<ToolResponse> {
  try {
    const parsed = deleteContactSegmentZod.safeParse(raw ?? {});
    if (!parsed.success) {
      const msg = parsed.error.issues
        .map((e) => `${e.path.join(".")}: ${e.message}`)
        .join("; ");
      return {
        content: [{ type: "text", text: `Invalid input: ${msg}` }],
        isError: true,
      };
    }

    const { segment_id: segmentId } = parsed.data;

    const mailtrap = requireClient("contact segments");

    // TODO: drop the cast after bumping mailtrap to the release that ships contactSegments.delete
    const { contactSegments } = mailtrap as unknown as {
      contactSegments: {
        delete(id: number): Promise<unknown>;
      };
    };

    await contactSegments.delete(segmentId);

    return buildSuccessResponse(
      JSON.stringify({ segment_id: segmentId, deleted: true }, null, 2)
    );
  } catch (error) {
    return buildErrorResponse("delete contact segment", error);
  }
}

export default deleteContactSegment;
