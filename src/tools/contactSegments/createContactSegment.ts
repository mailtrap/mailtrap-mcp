import { requireClient } from "../../client";
import {
  ContactSegment,
  CreateContactSegmentRequest,
} from "../../types/mailtrap";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";

async function createContactSegment({
  name,
  conditions,
}: CreateContactSegmentRequest): Promise<ToolResponse> {
  try {
    const mailtrap = requireClient("contact segments");

    // TODO: drop the cast after bumping mailtrap to the release that ships contactSegments.create
    const { contactSegments } = mailtrap as unknown as {
      contactSegments: {
        create(
          params: CreateContactSegmentRequest
        ): Promise<{ data: ContactSegment }>;
      };
    };

    const params: CreateContactSegmentRequest = { name };
    if (conditions !== undefined) {
      params.conditions = conditions;
    }

    const response = await contactSegments.create(params);

    return buildSuccessResponse(JSON.stringify(response.data, null, 2));
  } catch (error) {
    return buildErrorResponse("create contact segment", error);
  }
}

export default createContactSegment;
