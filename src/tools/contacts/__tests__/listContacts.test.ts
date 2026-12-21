import listContacts from "../listContacts";
import { requireClient } from "../../../client";

const mockClient = {
  contacts: {
    getList: jest.fn(),
  },
};

jest.mock("../../../client", () => ({
  requireClient: jest.fn(() => mockClient),
}));

describe("listContacts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (requireClient as jest.Mock).mockReturnValue(mockClient);
  });

  it("returns the contacts with pagination as JSON", async () => {
    mockClient.contacts.getList.mockResolvedValue({
      data: [
        {
          id: "018dd5e3-f6d2-7c00-8f9b-e5c3f2d8a132",
          email: "john.smith@example.com",
          created_at: 1742820600230,
          updated_at: 1742820600230,
          list_ids: [1, 2],
          status: "subscribed",
          fields: { first_name: "John" },
        },
      ],
      pagination: {
        token: null,
        prev_token: null,
        next_token: "WzE3NDI5MDY5OTkxMjNd",
      },
    });

    const result = await listContacts({});

    expect(requireClient).toHaveBeenCalledWith("contacts");
    expect(mockClient.contacts.getList).toHaveBeenCalledWith(undefined);
    expect(result.content[0].text).toContain(
      '"email": "john.smith@example.com"'
    );
    expect(result.content[0].text).toContain('"status": "subscribed"');
    expect(result.content[0].text).toContain(
      '"next_token": "WzE3NDI5MDY5OTkxMjNd"'
    );
    expect(result.isError).toBeUndefined();
  });

  it("passes every filter and the cursor to the client", async () => {
    mockClient.contacts.getList.mockResolvedValue({
      data: [{ id: "a", email: "john@example.com" }],
    });

    await listContacts({
      list_id: 3229,
      segment_id: 12,
      status: "unsubscribed",
      email: "john@",
      per_page: 50,
      token: "WzE3NDI5MDY5OTkxMjNd",
    });

    expect(mockClient.contacts.getList.mock.calls[0][0]).toStrictEqual({
      list_id: 3229,
      segment_id: 12,
      status: "unsubscribed",
      email: "john@",
      per_page: 50,
      token: "WzE3NDI5MDY5OTkxMjNd",
    });
  });

  it("sends only the filters that were given", async () => {
    mockClient.contacts.getList.mockResolvedValue({
      data: [{ id: "a", email: "john@example.com" }],
    });

    await listContacts({ segment_id: 12, status: "subscribed" });

    expect(mockClient.contacts.getList.mock.calls[0][0]).toStrictEqual({
      segment_id: 12,
      status: "subscribed",
    });
  });

  it("calls the client without options when no params are given", async () => {
    mockClient.contacts.getList.mockResolvedValue({ data: [] });

    await listContacts(undefined);

    expect(mockClient.contacts.getList).toHaveBeenCalledWith(undefined);
  });

  it.each([
    { status: "pending" },
    { per_page: 500 },
    { token: 2 },
    { segment_id: "12" },
    { unknown: true },
  ])("rejects invalid input %p", async (input) => {
    const result = await listContacts(input);

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Invalid input");
    expect(mockClient.contacts.getList).not.toHaveBeenCalled();
  });

  it("returns the empty message when no contacts match", async () => {
    mockClient.contacts.getList.mockResolvedValue({
      data: [],
      pagination: { token: null, next_token: null },
    });

    const result = await listContacts({ email: "nobody@" });

    expect(result.content[0].text).toBe("No contacts found.");
  });

  it("says there are no more contacts when a later page is empty", async () => {
    mockClient.contacts.getList.mockResolvedValue({
      data: [],
      pagination: { token: "WzE3NDI5MDY5OTkxMjNd", next_token: null },
    });

    const result = await listContacts({
      per_page: 1,
      token: "WzE3NDI5MDY5OTkxMjNd",
    });

    expect(result.content[0].text).toBe(
      "No more contacts: the previous page was the last one."
    );
  });

  it("handles a null response", async () => {
    mockClient.contacts.getList.mockResolvedValue(null);

    const result = await listContacts({});

    expect(result.content[0].text).toBe("No contacts found.");
  });

  it("surfaces API errors", async () => {
    mockClient.contacts.getList.mockRejectedValue(
      new Error("Request failed with status code 422")
    );

    const result = await listContacts({ segment_id: 99 });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to list contacts: Request failed with status code 422"
    );
  });
});
