import { requireClient } from "../../client";
import { DeleteContactSegmentRequest } from "../../types/mailtrap";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";

async function deleteContactSegment({
  segment_id,
}: DeleteContactSegmentRequest): Promise<ToolResponse> {
  try {
    const mailtrap = requireClient("contact segments");

    // TODO: drop the cast after bumping mailtrap to the release that ships contactSegments.delete
    const { contactSegments } = mailtrap as unknown as {
      contactSegments: {
        delete(id: number): Promise<unknown>;
      };
    };

    await contactSegments.delete(segment_id);

    return buildSuccessResponse(
      JSON.stringify({ segment_id, deleted: true }, null, 2)
    );
  } catch (error) {
    return buildErrorResponse("delete contact segment", error);
  }
}

export default deleteContactSegment;
