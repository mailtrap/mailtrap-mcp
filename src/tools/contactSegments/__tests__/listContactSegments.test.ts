import listContactSegments from "../listContactSegments";
import { requireClient } from "../../../client";

const mockClient = {
  contactSegments: {
    getList: jest.fn(),
  },
};

jest.mock("../../../client", () => ({
  requireClient: jest.fn(() => mockClient),
}));

describe("listContactSegments", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (requireClient as jest.Mock).mockReturnValue(mockClient);
  });

  it("returns the segments with pagination as JSON", async () => {
    mockClient.contactSegments.getList.mockResolvedValue({
      data: [
        {
          id: 12,
          name: "Engaged Acme customers",
          conditions: [
            [{ name: "fields.company", operator: "ci_contain", value: "acme" }],
          ],
          created_at: "2026-11-20T10:15:30.123Z",
          updated_at: "2026-11-21T08:02:11.456Z",
        },
        {
          id: 13,
          name: "Spring sale audience",
          conditions: [],
          created_at: "2026-11-21T09:40:05.789Z",
          updated_at: "2026-11-21T09:40:05.789Z",
        },
      ],
      pagination: { token: 1, next_token: 2 },
    });

    const result = await listContactSegments({});

    expect(requireClient).toHaveBeenCalledWith("contact segments");
    expect(mockClient.contactSegments.getList).toHaveBeenCalledWith(undefined);
    expect(result.content[0].text).toContain(
      '"name": "Engaged Acme customers"'
    );
    expect(result.content[0].text).toContain('"operator": "ci_contain"');
    expect(result.content[0].text).toContain('"next_token": 2');
    expect(result.isError).toBeUndefined();
  });

  it("passes pagination params to the client", async () => {
    mockClient.contactSegments.getList.mockResolvedValue({
      data: [{ id: 12, name: "Engaged Acme customers", conditions: [] }],
      pagination: { token: 2 },
    });

    await listContactSegments({ token: 2, per_page: 20 });

    expect(mockClient.contactSegments.getList).toHaveBeenCalledWith({
      token: 2,
      per_page: 20,
    });
  });

  it("calls the client without options when no params are given", async () => {
    mockClient.contactSegments.getList.mockResolvedValue({ data: [] });

    await listContactSegments(undefined);

    expect(mockClient.contactSegments.getList).toHaveBeenCalledWith(undefined);
  });

  it("rejects invalid input", async () => {
    const result = await listContactSegments({ per_page: 500 });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Invalid input");
    expect(mockClient.contactSegments.getList).not.toHaveBeenCalled();
  });

  it("returns the empty message when no segments exist", async () => {
    mockClient.contactSegments.getList.mockResolvedValue({
      data: [],
      pagination: { token: 1 },
    });

    const result = await listContactSegments({});

    expect(result.content[0].text).toBe(
      "No contact segments in your Mailtrap account."
    );
  });

  it("names the page when a page past the last one is empty", async () => {
    mockClient.contactSegments.getList.mockResolvedValue({
      data: [],
      pagination: { token: 3, prev_token: 2, next_token: null },
    });

    const result = await listContactSegments({ token: 3 });

    expect(result.content[0].text).toBe("No contact segments on page 3.");
  });

  it("handles a null response", async () => {
    mockClient.contactSegments.getList.mockResolvedValue(null);

    const result = await listContactSegments({});

    expect(result.content[0].text).toBe(
      "No contact segments in your Mailtrap account."
    );
  });

  it("surfaces API errors", async () => {
    mockClient.contactSegments.getList.mockRejectedValue(new Error("boom"));

    const result = await listContactSegments({});

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to list contact segments: boom"
    );
  });
});
