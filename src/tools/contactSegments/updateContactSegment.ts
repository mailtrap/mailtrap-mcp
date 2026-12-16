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

type UpdateContactSegmentParams = Omit<
  UpdateContactSegmentRequest,
  "segment_id"
>;

async function updateContactSegment({
  segment_id,
  name,
  conditions,
}: UpdateContactSegmentRequest): Promise<ToolResponse> {
  try {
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

    // Send only the keys the caller gave: a key left out stays as it is, and
    // the API refuses `"conditions": null`.
    const params: UpdateContactSegmentParams = {};
    if (name !== undefined) {
      params.name = name;
    }
    if (conditions !== undefined) {
      params.conditions = conditions;
    }

    const response = await contactSegments.update(segment_id, params);

    return buildSuccessResponse(JSON.stringify(response.data, null, 2));
  } catch (error) {
    return buildErrorResponse("update contact segment", error);
  }
}

export default updateContactSegment;
