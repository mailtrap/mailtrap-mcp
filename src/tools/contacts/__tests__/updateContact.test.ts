import updateContact from "../updateContact";
import { requireClient } from "../../../client";

const mockClient = {
  contacts: {
    update: jest.fn(),
  },
};

jest.mock("../../../client", () => ({
  requireClient: jest.fn(() => mockClient),
}));

describe("updateContact", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (requireClient as jest.Mock).mockReturnValue(mockClient);
  });

  it("updates a contact and returns the JSON response", async () => {
    mockClient.contacts.update.mockResolvedValue({
      data: {
        id: "abc-1",
        email: "alice@example.com",
        list_ids: [10, 11],
        status: "subscribed",
        fields: { first_name: "Alice" },
      },
    });

    const result = await updateContact({
      contact_identifier: "abc-1",
      fields: { first_name: "Alice" },
      list_ids_included: [11],
    });

    expect(requireClient).toHaveBeenCalledWith("contacts");
    expect(mockClient.contacts.update).toHaveBeenCalledWith("abc-1", {
      fields: { first_name: "Alice" },
      list_ids_included: [11],
    });
    expect(result.content[0].text).toContain('"id": "abc-1"');
    expect(result.content[0].text).toContain('"first_name": "Alice"');
    expect(result.isError).toBeUndefined();
  });

  it("passes only the fields the caller actually provided", async () => {
    mockClient.contacts.update.mockResolvedValue({
      data: { id: "abc-1", email: "alice@example.com" },
    });

    await updateContact({
      contact_identifier: "alice@example.com",
      unsubscribed: true,
    });

    expect(mockClient.contacts.update).toHaveBeenCalledWith(
      "alice@example.com",
      { unsubscribed: true }
    );
  });

  it("updates only the subscription topic preferences", async () => {
    mockClient.contacts.update.mockResolvedValue({
      data: {
        id: "abc-1",
        email: "alice@example.com",
        subscription_topics: [
          { subscription_topic_id: 7, domain_id: 435, status: "unsubscribed" },
          { subscription_topic_id: 7, domain_id: 436, status: "subscribed" },
        ],
      },
    });

    const result = await updateContact({
      contact_identifier: "abc-1",
      subscription_topics: [
        { subscription_topic_id: 7, domain_id: 435, status: "unsubscribed" },
      ],
    });

    expect(mockClient.contacts.update).toHaveBeenCalledWith("abc-1", {
      subscription_topics: [
        { subscription_topic_id: 7, domain_id: 435, status: "unsubscribed" },
      ],
    });
    expect(result.content[0].text).toContain('"domain_id": 436');
    expect(result.isError).toBeUndefined();
  });

  it("surfaces the 422 for an account without subscription topics", async () => {
    mockClient.contacts.update.mockRejectedValue(
      new Error("subscription_topics: are not available for this account")
    );

    const result = await updateContact({
      contact_identifier: "abc-1",
      subscription_topics: [
        { subscription_topic_id: 7, domain_id: 435, status: "subscribed" },
      ],
    });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to update contact: subscription_topics: are not available for this account"
    );
  });

  it("surfaces the 503 message when topic preferences weren't saved", async () => {
    mockClient.contacts.update.mockRejectedValue(
      new Error(
        "The contact was saved, but its subscription topic preferences were not. Send them again in an update of contact abc-1."
      )
    );

    const result = await updateContact({
      contact_identifier: "abc-1",
      subscription_topics: [
        { subscription_topic_id: 7, domain_id: 435, status: "subscribed" },
      ],
    });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to update contact: The contact was saved, but its subscription topic preferences were not. Send them again in an update of contact abc-1."
    );
  });

  it("surfaces API errors", async () => {
    mockClient.contacts.update.mockRejectedValue(new Error("not found"));

    const result = await updateContact({
      contact_identifier: "missing",
      unsubscribed: true,
    });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe("Failed to update contact: not found");
  });
});
