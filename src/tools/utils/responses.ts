export interface ToolResponse {
  content: { type: string; text: string }[];
  isError?: boolean;
}

export function buildSuccessResponse(text: string): ToolResponse {
  return {
    content: [{ type: "text", text }],
  };
}

export function buildErrorResponse(
  action: string,
  error: unknown
): ToolResponse {
  const errorMessage = error instanceof Error ? error.message : String(error);
  return {
    content: [{ type: "text", text: `Failed to ${action}: ${errorMessage}` }],
    isError: true,
  };
}

/** Request never reached Mailtrap, so nothing was sent. */
const NOT_CONNECTED_CODES = new Set(["ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN"]);

/**
 * True when the request got no HTTP response (timeout, dropped connection),
 * so Mailtrap may have accepted it anyway. The SDK keeps the axios error in
 * `cause`.
 */
function gotNoResponse(error: unknown): boolean {
  const cause =
    error instanceof Error
      ? (error.cause as
          | { isAxiosError?: boolean; response?: unknown; code?: string }
          | undefined)
      : undefined;

  return (
    cause?.isAxiosError === true &&
    cause.response === undefined &&
    !NOT_CONNECTED_CODES.has(cause.code ?? "")
  );
}

/**
 * Error response for tools that send email: a send that got no response is
 * reported as an unknown outcome instead of a failure.
 */
export function buildSendErrorResponse(
  action: string,
  error: unknown
): ToolResponse {
  if (!gotNoResponse(error)) {
    return buildErrorResponse(action, error);
  }

  const errorMessage = error instanceof Error ? error.message : String(error);
  return {
    content: [
      {
        type: "text",
        text: `Unknown outcome for ${action}: ${errorMessage}. No response was received, so the request may have gone through. Check list-email-logs before retrying, because a retry sends again; if you cannot check, ask the user before retrying.`,
      },
    ],
    isError: true,
  };
}
