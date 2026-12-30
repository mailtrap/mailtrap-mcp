import {
  buildErrorResponse,
  buildSendErrorResponse,
  buildSuccessResponse,
} from "../responses";

describe("buildSuccessResponse", () => {
  it("wraps text into a single content item", () => {
    const result = buildSuccessResponse("Done.");

    expect(result).toEqual({
      content: [{ type: "text", text: "Done." }],
    });
    expect(result.isError).toBeUndefined();
  });

  it("preserves empty strings", () => {
    const result = buildSuccessResponse("");

    expect(result.content).toEqual([{ type: "text", text: "" }]);
  });

  it("preserves multi-line text verbatim", () => {
    const multiline = "Line 1\nLine 2\nLine 3";

    const result = buildSuccessResponse(multiline);

    expect(result.content[0].text).toBe(multiline);
  });
});

describe("buildErrorResponse", () => {
  it("formats Error instances using their message", () => {
    const result = buildErrorResponse(
      "do thing",
      new Error("something exploded")
    );

    expect(result).toEqual({
      content: [
        { type: "text", text: "Failed to do thing: something exploded" },
      ],
      isError: true,
    });
  });

  it("coerces non-Error values via String()", () => {
    const result = buildErrorResponse("do thing", "raw string failure");

    expect(result.content[0].text).toBe(
      "Failed to do thing: raw string failure"
    );
    expect(result.isError).toBe(true);
  });

  it("handles null and undefined errors", () => {
    expect(buildErrorResponse("do thing", null).content[0].text).toBe(
      "Failed to do thing: null"
    );
    expect(buildErrorResponse("do thing", undefined).content[0].text).toBe(
      "Failed to do thing: undefined"
    );
  });

  it("interpolates the action verb into the message", () => {
    const result = buildErrorResponse(
      "list sandboxes",
      new Error("network down")
    );

    expect(result.content[0].text).toBe(
      "Failed to list sandboxes: network down"
    );
  });
});

describe("buildSendErrorResponse", () => {
  const sdkError = (message: string, cause: Record<string, unknown>) =>
    new Error(message, { cause: { isAxiosError: true, ...cause } });

  it("reports an unknown outcome when the request timed out", () => {
    const result = buildSendErrorResponse(
      "send email",
      sdkError("timeout of 10000ms exceeded", { code: "ECONNABORTED" })
    );

    expect(result).toEqual({
      content: [
        {
          type: "text",
          text: "Unknown outcome for send email: timeout of 10000ms exceeded. No response was received, so the request may have gone through. Check list-email-logs before retrying, because a retry sends again; if you cannot check, ask the user before retrying.",
        },
      ],
      isError: true,
    });
  });

  it("reports an unknown outcome when the connection dropped", () => {
    const result = buildSendErrorResponse(
      "send email",
      sdkError("socket hang up", { code: "ECONNRESET" })
    );

    expect(result.content[0].text).toContain(
      "Unknown outcome for send email: socket hang up."
    );
  });

  it.each([
    ["has a code that is not listed", { code: "ERR_NETWORK" }],
    ["has no code", {}],
  ])("reports an unknown outcome when the error %s", (_, cause) => {
    const result = buildSendErrorResponse(
      "send email",
      sdkError("Network Error", cause)
    );

    expect(result.content[0].text).toContain(
      "Unknown outcome for send email: Network Error."
    );
  });

  it("reports a failure when the cause is not an axios error", () => {
    const result = buildSendErrorResponse(
      "send email",
      new Error("boom", { cause: { code: "ECONNABORTED" } })
    );

    expect(result.content[0].text).toBe("Failed to send email: boom");
  });

  it.each(["ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN"])(
    "reports a failure when the request never connected (%s)",
    (code) => {
      const result = buildSendErrorResponse(
        "send email",
        sdkError("connect failed", { code })
      );

      expect(result.content[0].text).toBe(
        "Failed to send email: connect failed"
      );
    }
  );

  it("reports a failure when Mailtrap responded with an error", () => {
    const result = buildSendErrorResponse(
      "send email",
      sdkError("Unauthorized", {
        code: "ERR_BAD_REQUEST",
        response: { status: 401 },
      })
    );

    expect(result.content[0].text).toBe("Failed to send email: Unauthorized");
  });

  it("reports a failure for errors raised before the request", () => {
    const result = buildSendErrorResponse(
      "send email",
      new Error("Either HTML or TEXT body is required")
    );

    expect(result).toEqual({
      content: [
        {
          type: "text",
          text: "Failed to send email: Either HTML or TEXT body is required",
        },
      ],
      isError: true,
    });
  });
});
