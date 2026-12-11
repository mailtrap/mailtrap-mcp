import updateContactSegment from "../updateContactSegment";
import { requireClient } from "../../../client";

const mockClient = {
  contactSegments: {
    update: jest.fn(),
  },
};

jest.mock("../../../client", () => ({
  requireClient: jest.fn(() => mockClient),
}));

describe("updateContactSegment", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (requireClient as jest.Mock).mockReturnValue(mockClient);
  });

  it("sends only the name when conditions are not given", async () => {
    mockClient.contactSegments.update.mockResolvedValue({
      data: {
        id: 12,
        name: "Acme customers",
        conditions: [
          [{ name: "email", operator: "ends_with", value: "@acme.com" }],
        ],
      },
    });

    const result = await updateContactSegment({
      segment_id: 12,
      name: "Acme customers",
    });

    expect(requireClient).toHaveBeenCalledWith("contact segments");
    expect(mockClient.contactSegments.update).toHaveBeenCalledTimes(1);
    const [id, body] = mockClient.contactSegments.update.mock.calls[0];
    expect(id).toBe(12);
    expect(body).toStrictEqual({ name: "Acme customers" });
    expect(body).not.toHaveProperty("conditions");
    expect(result.content[0].text).toContain('"name": "Acme customers"');
    expect(result.content[0].text).not.toContain('"data"');
    expect(result.isError).toBeUndefined();
  });

  it("sends an empty conditions array to remove the conditions", async () => {
    mockClient.contactSegments.update.mockResolvedValue({
      data: { id: 12, name: "Acme customers", conditions: [] },
    });

    await updateContactSegment({ segment_id: 12, conditions: [] });

    const [id, body] = mockClient.contactSegments.update.mock.calls[0];
    expect(id).toBe(12);
    expect(body).toStrictEqual({ conditions: [] });
  });

  it("sends new conditions as given", async () => {
    const conditions = [
      [{ name: "list_ids", operator: "equal", value: [3229] }],
    ];
    mockClient.contactSegments.update.mockResolvedValue({
      data: { id: 12, name: "Acme customers", conditions },
    });

    await updateContactSegment({
      segment_id: 12,
      name: "List 3229",
      conditions,
    });

    expect(mockClient.contactSegments.update.mock.calls[0][1]).toStrictEqual({
      name: "List 3229",
      conditions,
    });
  });

  it("surfaces API errors", async () => {
    mockClient.contactSegments.update.mockRejectedValue(
      new Error("has already been taken")
    );

    const result = await updateContactSegment({
      segment_id: 12,
      name: "Taken",
    });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to update contact segment: has already been taken"
    );
  });
});
