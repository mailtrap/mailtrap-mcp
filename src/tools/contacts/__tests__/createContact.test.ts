import createContact from "../createContact";
import { requireClient } from "../../../client";

const mockClient = {
  contacts: {
    create: jest.fn(),
  },
};

jest.mock("../../../client", () => ({
  requireClient: jest.fn(() => mockClient),
}));

describe("createContact", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (requireClient as jest.Mock).mockReturnValue(mockClient);
  });

  it("creates a contact with all fields and returns the result as JSON", async () => {
    mockClient.contacts.create.mockResolvedValue({
      data: {
        id: "new-1",
        email: "alice@example.com",
        created_at: 1716100000,
        updated_at: 1716100000,
        list_ids: [10, 20],
        status: "subscribed",
        fields: { first_name: "Alice", age: 30 },
      },
    });

    const result = await createContact({
      email: "alice@example.com",
      fields: { first_name: "Alice", age: 30 },
      list_ids: [10, 20],
    });

    expect(requireClient).toHaveBeenCalledWith("contacts");
    expect(mockClient.contacts.create).toHaveBeenCalledWith({
      email: "alice@example.com",
      fields: { first_name: "Alice", age: 30 },
      list_ids: [10, 20],
    });
    expect(result.content[0].text).toContain('"id": "new-1"');
    expect(result.content[0].text).toContain('"first_name": "Alice"');
    expect(result.isError).toBeUndefined();
  });

  it("passes through only the email when optionals are omitted", async () => {
    mockClient.contacts.create.mockResolvedValue({
      data: {
        id: "new-2",
        email: "bob@example.com",
        list_ids: [],
        status: "subscribed",
        fields: {},
      },
    });

    await createContact({ email: "bob@example.com" });

    expect(mockClient.contacts.create).toHaveBeenCalledWith({
      email: "bob@example.com",
    });
  });

  it("passes subscription topic preferences through and returns them", async () => {
    const subscriptionTopics = [
      { subscription_topic_id: 7, domain_id: 435, status: "unsubscribed" },
    ] as const;
    mockClient.contacts.create.mockResolvedValue({
      data: {
        id: "new-3",
        email: "carol@example.com",
        list_ids: [],
        status: "subscribed",
        fields: {},
        subscription_topics: subscriptionTopics,
      },
    });

    const result = await createContact({
      email: "carol@example.com",
      subscription_topics: [...subscriptionTopics],
    });

    expect(mockClient.contacts.create).toHaveBeenCalledWith({
      email: "carol@example.com",
      subscription_topics: subscriptionTopics,
    });
    expect(result.content[0].text).toContain('"subscription_topic_id": 7');
    expect(result.content[0].text).toContain('"status": "unsubscribed"');
    expect(result.isError).toBeUndefined();
  });

  it("surfaces the 503 message when topic preferences weren't saved", async () => {
    mockClient.contacts.create.mockRejectedValue(
      new Error(
        "The contact was saved, but its subscription topic preferences were not. Send them again in an update of contact abc-1."
      )
    );

    const result = await createContact({
      email: "carol@example.com",
      subscription_topics: [
        { subscription_topic_id: 7, domain_id: 435, status: "subscribed" },
      ],
    });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to create contact: The contact was saved, but its subscription topic preferences were not. Send them again in an update of contact abc-1."
    );
  });

  it("surfaces API errors", async () => {
    mockClient.contacts.create.mockRejectedValue(
      new Error("email already exists")
    );

    const result = await createContact({ email: "alice@example.com" });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to create contact: email already exists"
    );
  });
});
