import listSubscriptionTopics from "../listSubscriptionTopics";
import { requireClient } from "../../../client";

const mockClient = {
  subscriptionTopics: {
    getList: jest.fn(),
  },
};

jest.mock("../../../client", () => ({
  requireClient: jest.fn(() => mockClient),
}));

describe("listSubscriptionTopics", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (requireClient as jest.Mock).mockReturnValue(mockClient);
  });

  it("returns the topics with pagination as JSON", async () => {
    mockClient.subscriptionTopics.getList.mockResolvedValue({
      data: [
        {
          id: 12,
          name: "Product updates",
          description: null,
          domain_id: null,
          deleted_at: null,
          created_at: "2026-11-01T10:00:00Z",
          updated_at: "2026-11-01T10:00:00Z",
        },
        {
          id: 13,
          name: "Weekly digest",
          description: "Our best posts of the week",
          domain_id: 435,
          deleted_at: null,
          created_at: "2026-11-02T10:00:00Z",
          updated_at: "2026-11-02T10:00:00Z",
        },
      ],
      pagination: { token: 1, next_token: 2 },
    });

    const result = await listSubscriptionTopics({});

    expect(requireClient).toHaveBeenCalledWith("subscription topics", {
      requireAccountId: false,
    });
    expect(mockClient.subscriptionTopics.getList).toHaveBeenCalledWith(
      undefined
    );
    expect(result.content[0].text).toContain('"name": "Product updates"');
    expect(result.content[0].text).toContain('"domain_id": 435');
    expect(result.content[0].text).toContain('"next_token": 2');
    expect(result.isError).toBeUndefined();
  });

  it("passes pagination params to the client", async () => {
    mockClient.subscriptionTopics.getList.mockResolvedValue({
      data: [{ id: 12, name: "Product updates" }],
      pagination: { token: 2 },
    });

    await listSubscriptionTopics({ token: 2, per_page: 10 });

    expect(mockClient.subscriptionTopics.getList).toHaveBeenCalledWith({
      token: 2,
      per_page: 10,
    });
  });

  it("calls the client without options when no params are given", async () => {
    mockClient.subscriptionTopics.getList.mockResolvedValue({ data: [] });

    await listSubscriptionTopics(undefined);

    expect(mockClient.subscriptionTopics.getList).toHaveBeenCalledWith(
      undefined
    );
  });

  it("rejects invalid input", async () => {
    const result = await listSubscriptionTopics({ per_page: 500 });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Invalid input");
    expect(mockClient.subscriptionTopics.getList).not.toHaveBeenCalled();
  });

  it("returns the empty message when no topics exist", async () => {
    mockClient.subscriptionTopics.getList.mockResolvedValue({
      data: [],
      pagination: { token: 1 },
    });

    const result = await listSubscriptionTopics({});

    expect(result.content[0].text).toBe(
      "No subscription topics in your Mailtrap account."
    );
  });

  it("handles a null response", async () => {
    mockClient.subscriptionTopics.getList.mockResolvedValue(null);

    const result = await listSubscriptionTopics({});

    expect(result.content[0].text).toBe(
      "No subscription topics in your Mailtrap account."
    );
  });

  it("surfaces API errors", async () => {
    mockClient.subscriptionTopics.getList.mockRejectedValue(
      new Error("Request failed with status code 403")
    );

    const result = await listSubscriptionTopics({});

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to list subscription topics: Request failed with status code 403"
    );
  });
});
