import { requireClient } from "../../client";
import { ContactSegmentWithStats } from "../../types/mailtrap";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";
import { getContactSegmentZod } from "./schemas/getContactSegment";

async function getContactSegment(raw: unknown): Promise<ToolResponse> {
  try {
    const parsed = getContactSegmentZod.safeParse(raw ?? {});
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

    // TODO: drop the cast after bumping mailtrap to the release that ships contactSegments.get
    const { contactSegments } = mailtrap as unknown as {
      contactSegments: {
        get(id: number): Promise<{ data: ContactSegmentWithStats }>;
      };
    };

    const response = await contactSegments.get(segmentId);

    return buildSuccessResponse(JSON.stringify(response.data, null, 2));
  } catch (error) {
    return buildErrorResponse("get contact segment", error);
  }
}

export default getContactSegment;
