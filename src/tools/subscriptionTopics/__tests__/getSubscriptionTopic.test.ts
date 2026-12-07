import getSubscriptionTopic from "../getSubscriptionTopic";
import { requireClient } from "../../../client";

const mockClient = {
  subscriptionTopics: {
    get: jest.fn(),
  },
};

jest.mock("../../../client", () => ({
  requireClient: jest.fn(() => mockClient),
}));

describe("getSubscriptionTopic", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (requireClient as jest.Mock).mockReturnValue(mockClient);
  });

  it("unwraps the data envelope and returns the topic as JSON", async () => {
    mockClient.subscriptionTopics.get.mockResolvedValue({
      data: {
        id: 12,
        name: "Product updates",
        description: null,
        domain_id: null,
        deleted_at: null,
        created_at: "2026-11-01T10:00:00Z",
        updated_at: "2026-11-01T10:00:00Z",
      },
    });

    const result = await getSubscriptionTopic({ subscription_topic_id: 12 });

    expect(requireClient).toHaveBeenCalledWith("subscription topics", {
      requireAccountId: false,
    });
    expect(mockClient.subscriptionTopics.get).toHaveBeenCalledWith(12);
    expect(result.content[0].text).toContain('"id": 12');
    expect(result.content[0].text).toContain('"name": "Product updates"');
    expect(result.content[0].text).not.toContain('"data"');
    expect(result.isError).toBeUndefined();
  });

  it("returns a deleted topic with its deleted_at", async () => {
    mockClient.subscriptionTopics.get.mockResolvedValue({
      data: {
        id: 14,
        name: "Old news",
        description: null,
        domain_id: 435,
        deleted_at: "2026-11-20T09:00:00Z",
        created_at: "2026-11-01T10:00:00Z",
        updated_at: "2026-11-20T09:00:00Z",
      },
    });

    const result = await getSubscriptionTopic({ subscription_topic_id: 14 });

    expect(result.content[0].text).toContain(
      '"deleted_at": "2026-11-20T09:00:00Z"'
    );
    expect(result.isError).toBeUndefined();
  });

  it("surfaces API errors", async () => {
    mockClient.subscriptionTopics.get.mockRejectedValue(new Error("Not Found"));

    const result = await getSubscriptionTopic({ subscription_topic_id: 99 });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to get subscription topic: Not Found"
    );
  });
});
