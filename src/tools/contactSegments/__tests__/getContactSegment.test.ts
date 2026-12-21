import getContactSegment from "../getContactSegment";
import { requireClient } from "../../../client";

const mockClient = {
  contactSegments: {
    get: jest.fn(),
  },
};

jest.mock("../../../client", () => ({
  requireClient: jest.fn(() => mockClient),
}));

describe("getContactSegment", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (requireClient as jest.Mock).mockReturnValue(mockClient);
  });

  it("unwraps the data envelope and returns the segment with its stats", async () => {
    mockClient.contactSegments.get.mockResolvedValue({
      data: {
        id: 12,
        name: "Engaged Acme customers",
        conditions: [
          [{ name: "email", operator: "ends_with", value: "@acme.com" }],
        ],
        created_at: "2026-11-20T10:15:30.123Z",
        updated_at: "2026-11-21T08:02:11.456Z",
        stats: { contacts_count: 340, subscribed_contacts_count: 310 },
      },
    });

    const result = await getContactSegment({ segment_id: 12 });

    expect(requireClient).toHaveBeenCalledWith("contact segments");
    expect(mockClient.contactSegments.get).toHaveBeenCalledWith(12);
    expect(result.content[0].text).toContain('"id": 12');
    expect(result.content[0].text).toContain('"contacts_count": 340');
    expect(result.content[0].text).toContain(
      '"subscribed_contacts_count": 310'
    );
    expect(result.content[0].text).not.toContain('"data"');
    expect(result.isError).toBeUndefined();
  });

  it.each([
    [{}, "segment_id"],
    [undefined, "segment_id"],
    [{ segment_id: "12" }, "segment_id"],
    [{ segment_id: 12, id: 12 }, "id"],
  ])("rejects invalid input %p", async (input, expected) => {
    const result = await getContactSegment(input);

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Invalid input");
    expect(result.content[0].text).toContain(expected);
    expect(mockClient.contactSegments.get).not.toHaveBeenCalled();
  });

  it("surfaces API errors", async () => {
    mockClient.contactSegments.get.mockRejectedValue(new Error("Not Found"));

    const result = await getContactSegment({ segment_id: 99 });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to get contact segment: Not Found"
    );
  });
});
