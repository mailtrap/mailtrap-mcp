import { requireClient } from "../../client";
import {
  ContactSegmentWithStats,
  GetContactSegmentRequest,
} from "../../types/mailtrap";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";

async function getContactSegment({
  segment_id,
}: GetContactSegmentRequest): Promise<ToolResponse> {
  try {
    const mailtrap = requireClient("contact segments");

    // TODO: drop the cast after bumping mailtrap to the release that ships contactSegments.get
    const { contactSegments } = mailtrap as unknown as {
      contactSegments: {
        get(id: number): Promise<{ data: ContactSegmentWithStats }>;
      };
    };

    const response = await contactSegments.get(segment_id);

    return buildSuccessResponse(JSON.stringify(response.data, null, 2));
  } catch (error) {
    return buildErrorResponse("get contact segment", error);
  }
}

export default getContactSegment;
