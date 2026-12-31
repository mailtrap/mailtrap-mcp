import createContactSegment from "../createContactSegment";
import { requireClient } from "../../../client";

const mockClient = {
  contactSegments: {
    create: jest.fn(),
  },
};

jest.mock("../../../client", () => ({
  requireClient: jest.fn(() => mockClient),
}));

const conditions = [
  [
    { name: "fields.company", operator: "ci_contain", value: "acme" },
    { name: "email", operator: "ends_with", value: "@acme.com" },
  ],
  [
    {
      name: "contact_events",
      operator: "nested_contain",
      value: [
        { name: "event_type", operator: "equal", value: "open" },
        { name: "campaign_id", operator: "optional_equal", value: null },
        { name: "created_at", operator: "within_last_day", value: 30 },
      ],
    },
  ],
];

describe("createContactSegment", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (requireClient as jest.Mock).mockReturnValue(mockClient);
  });

  it("sends the name and conditions as given and returns the segment", async () => {
    mockClient.contactSegments.create.mockResolvedValue({
      data: {
        id: 12,
        name: "Engaged Acme customers",
        conditions,
        created_at: "2026-11-20T10:15:30.123Z",
        updated_at: "2026-11-20T10:15:30.123Z",
      },
    });

    const result = await createContactSegment({
      name: "Engaged Acme customers",
      conditions,
    });

    expect(requireClient).toHaveBeenCalledWith("contact segments");
    expect(mockClient.contactSegments.create.mock.calls[0][0]).toStrictEqual({
      name: "Engaged Acme customers",
      conditions,
    });
    expect(result.content[0].text).toContain('"id": 12');
    expect(result.content[0].text).toContain('"operator": "nested_contain"');
    expect(result.content[0].text).not.toContain('"data"');
    expect(result.isError).toBeUndefined();
  });

  it("leaves conditions out when they are not given", async () => {
    mockClient.contactSegments.create.mockResolvedValue({
      data: { id: 13, name: "Spring sale audience", conditions: [] },
    });

    await createContactSegment({ name: "Spring sale audience" });

    expect(mockClient.contactSegments.create.mock.calls[0][0]).toStrictEqual({
      name: "Spring sale audience",
    });
  });

  it("sends a condition with an unknown key as given, for the API to refuse", async () => {
    const withTypo = [
      [{ name: "email", operator: "equal", value: "a@b.c", typo: 1 }],
    ];
    mockClient.contactSegments.create.mockResolvedValue({
      data: { id: 12, name: "Acme", conditions: [] },
    });

    await createContactSegment({ name: "Acme", conditions: withTypo });

    expect(mockClient.contactSegments.create).toHaveBeenCalledWith({
      name: "Acme",
      conditions: withTypo,
    });
  });

  it.each([
    [{}, "name"],
    [undefined, "name"],
    [{ name: 5 }, "name"],
    [{ name: "Acme", conditions: null }, "conditions"],
    [{ name: "Acme", conditions: "email ends with @acme.com" }, "conditions"],
    [{ name: "Acme", segment_id: 12 }, "segment_id"],
  ])("rejects invalid input %p", async (input, expected) => {
    const result = await createContactSegment(input);

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Invalid input");
    expect(result.content[0].text).toContain(expected);
    expect(mockClient.contactSegments.create).not.toHaveBeenCalled();
  });

  it("surfaces API errors", async () => {
    mockClient.contactSegments.create.mockRejectedValue(
      new Error("conditions: group 1, condition 1: unknown operator")
    );

    const result = await createContactSegment({
      name: "Broken",
      conditions: [[{ name: "email", operator: "nope", value: "x" }]],
    });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to create contact segment: conditions: group 1, condition 1: unknown operator"
    );
  });
});
