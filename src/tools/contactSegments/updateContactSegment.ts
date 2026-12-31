import { requireClient } from "../../client";
import {
  ContactSegment,
  UpdateContactSegmentRequest,
} from "../../types/mailtrap";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";
import { updateContactSegmentZod } from "./schemas/updateContactSegment";

type UpdateContactSegmentParams = Omit<
  UpdateContactSegmentRequest,
  "segment_id"
>;

async function updateContactSegment(raw: unknown): Promise<ToolResponse> {
  try {
    const parsed = updateContactSegmentZod.safeParse(raw ?? {});
    if (!parsed.success) {
      const msg = parsed.error.issues
        .map((e) => `${e.path.join(".")}: ${e.message}`)
        .join("; ");
      return {
        content: [{ type: "text", text: `Invalid input: ${msg}` }],
        isError: true,
      };
    }

    // The parsed data has only the keys the caller gave, so a key left out
    // stays as it is.
    const { segment_id: segmentId, ...params } = parsed.data;

    const mailtrap = requireClient("contact segments");

    // TODO: drop the cast after bumping mailtrap to the release that ships contactSegments.update
    const { contactSegments } = mailtrap as unknown as {
      contactSegments: {
        update(
          id: number,
          params: UpdateContactSegmentParams
        ): Promise<{ data: ContactSegment }>;
      };
    };

    const response = await contactSegments.update(
      segmentId,
      params as UpdateContactSegmentParams
    );

    return buildSuccessResponse(JSON.stringify(response.data, null, 2));
  } catch (error) {
    return buildErrorResponse("update contact segment", error);
  }
}

export default updateContactSegment;
