import { requireClient } from "../../client";
import {
  ListContactsRequest,
  ListContactsResponse,
} from "../../types/mailtrap";
import {
  buildErrorResponse,
  buildSuccessResponse,
  ToolResponse,
} from "../utils/responses";
import { listContactsZod } from "./schemas/listContacts";

async function listContacts(raw: unknown): Promise<ToolResponse> {
  try {
    const parsed = listContactsZod.safeParse(raw ?? {});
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

    const mailtrap = requireClient("contacts");

    // TODO: drop the cast after bumping mailtrap to the release that ships contacts.getList
    const contacts = mailtrap.contacts as unknown as {
      getList(params?: ListContactsRequest): Promise<ListContactsResponse>;
    };

    const response = (await contacts.getList(
      Object.keys(params).length > 0 ? params : undefined
    )) as ListContactsResponse | null | undefined;

    const items = response?.data ?? [];

    // A full page always gets a next_token, so the page after it can be empty.
    if (items.length === 0) {
      return buildSuccessResponse(
        params.token != null
          ? "No more contacts: the previous page was the last one."
          : "No contacts found."
      );
    }

    return buildSuccessResponse(JSON.stringify(response, null, 2));
  } catch (error) {
    return buildErrorResponse("list contacts", error);
  }
}

export default listContacts;
