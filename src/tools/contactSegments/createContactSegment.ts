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
import { createContactSegmentZod } from "./schemas/createContactSegment";

async function createContactSegment(raw: unknown): Promise<ToolResponse> {
  try {
    const parsed = createContactSegmentZod.safeParse(raw ?? {});
    if (!parsed.success) {
      const msg = parsed.error.issues
        .map((e) => `${e.path.join(".")}: ${e.message}`)
        .join("; ");
      return {
        content: [{ type: "text", text: `Invalid input: ${msg}` }],
        isError: true,
      };
    }

    const mailtrap = requireClient("contact segments");

    // TODO: drop the cast after bumping mailtrap to the release that ships contactSegments.create
    const { contactSegments } = mailtrap as unknown as {
      contactSegments: {
        create(
          params: CreateContactSegmentRequest
        ): Promise<{ data: ContactSegment }>;
      };
    };

    // The parsed data has conditions only when the caller gave them.
    const response = await contactSegments.create(
      parsed.data as CreateContactSegmentRequest
    );

    return buildSuccessResponse(JSON.stringify(response.data, null, 2));
  } catch (error) {
    return buildErrorResponse("create contact segment", error);
  }
}

export default createContactSegment;
