import deleteContactSegment from "../deleteContactSegment";
import { requireClient } from "../../../client";

const mockClient = {
  contactSegments: {
    delete: jest.fn(),
  },
};

jest.mock("../../../client", () => ({
  requireClient: jest.fn(() => mockClient),
}));

describe("deleteContactSegment", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (requireClient as jest.Mock).mockReturnValue(mockClient);
  });

  it("deletes the segment and returns a confirmation payload", async () => {
    mockClient.contactSegments.delete.mockResolvedValue(undefined);

    const result = await deleteContactSegment({ segment_id: 12 });

    expect(requireClient).toHaveBeenCalledWith("contact segments");
    expect(mockClient.contactSegments.delete).toHaveBeenCalledWith(12);
    expect(result.content[0].text).toContain('"segment_id": 12');
    expect(result.content[0].text).toContain('"deleted": true');
    expect(result.isError).toBeUndefined();
  });

  it.each([
    [{}, "segment_id"],
    [undefined, "segment_id"],
    [{ segment_id: "12" }, "segment_id"],
    [{ segment_id: 12, id: 12 }, "id"],
  ])("rejects invalid input %p", async (input, expected) => {
    const result = await deleteContactSegment(input);

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Invalid input");
    expect(result.content[0].text).toContain(expected);
    expect(mockClient.contactSegments.delete).not.toHaveBeenCalled();
  });

  it("surfaces API errors", async () => {
    mockClient.contactSegments.delete.mockRejectedValue(
      new Error(
        "There must be no ongoing email campaigns using this contact segment."
      )
    );

    const result = await deleteContactSegment({ segment_id: 12 });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe(
      "Failed to delete contact segment: There must be no ongoing email campaigns using this contact segment."
    );
  });
});
