/** Stable machine contract shared by every bundled MCP tool. */
export const MCP_OUTPUT_SCHEMA_VERSION = "1.0.0";

/**
 * MCP outputSchema for both successful and failed tool calls. Successful calls
 * retain their legacy JSON text payload and add the envelope as
 * structuredContent, so older clients remain compatible.
 */
export const MCP_TOOL_OUTPUT_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  type: "object",
  properties: {
    schemaVersion: { type: "string", const: MCP_OUTPUT_SCHEMA_VERSION },
    tool: { type: "string", minLength: 1 },
    result: {},
    error: { type: "string", minLength: 1 },
    errorCode: {
      type: "string",
      enum: ["invalid_input", "authentication", "rate_limit", "transient", "internal"],
    },
    retryable: { type: "boolean" },
    hint: { type: "string", minLength: 1 },
  },
  required: ["schemaVersion", "tool"],
  oneOf: [
    {
      required: ["result"],
      not: { required: ["error"] },
    },
    {
      required: ["error", "errorCode", "retryable", "hint"],
      not: { required: ["result"] },
    },
  ],
  additionalProperties: false,
};

export function createToolSuccess(tool, result) {
  return {
    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    structuredContent: {
      schemaVersion: MCP_OUTPUT_SCHEMA_VERSION,
      tool,
      result,
    },
  };
}

const DEFAULT_ERROR_HINTS = {
  invalid_input: "Correct the tool name or arguments before retrying.",
  authentication: "Set a valid TRONGRID_API_KEY locally, then retry the read.",
  rate_limit: "Retry this read after exponential backoff and respect any Retry-After value.",
  transient: "Retry this read with exponential backoff; no transaction can be created by this server.",
  internal: "Check server stderr and arguments; do not loop automatically on an unclassified failure.",
};

const VALID_ERROR_CODES = new Set(Object.keys(DEFAULT_ERROR_HINTS));

export function createInvalidInputError(message, hint = DEFAULT_ERROR_HINTS.invalid_input) {
  const err = new Error(message);
  err.errorCode = "invalid_input";
  err.retryable = false;
  err.hint = hint;
  return err;
}

export function classifyToolError(error) {
  const message = error instanceof Error ? error.message : String(error ?? "Unknown error");

  // Respect explicit typed errorCode first so caller-supplied values (e.g. token="429" or "403")
  // cannot be misclassified by message regex heuristics.
  if (error && typeof error === "object" && typeof error.errorCode === "string" && VALID_ERROR_CODES.has(error.errorCode)) {
    const errorCode = error.errorCode;
    return {
      error: message,
      errorCode,
      retryable:
        typeof error.retryable === "boolean"
          ? error.retryable
          : errorCode === "rate_limit" || errorCode === "transient",
      hint: typeof error.hint === "string" && error.hint ? error.hint : DEFAULT_ERROR_HINTS[errorCode],
    };
  }

  const normalized = message.toLowerCase();

  if (/429|rate.?limit|too many requests/.test(normalized)) {
    return {
      error: message,
      errorCode: "rate_limit",
      retryable: true,
      hint: DEFAULT_ERROR_HINTS.rate_limit,
    };
  }

  if (/401|403|api.?key|unauthori[sz]ed|forbidden|authentication/.test(normalized)) {
    return {
      error: message,
      errorCode: "authentication",
      retryable: false,
      hint: DEFAULT_ERROR_HINTS.authentication,
    };
  }

  if (/unknown|invalid|missing|required|malformed|bad address|unsupported/.test(normalized)) {
    return {
      error: message,
      errorCode: "invalid_input",
      retryable: false,
      hint: DEFAULT_ERROR_HINTS.invalid_input,
    };
  }

  if (/timeout|timed out|econn|enotfound|network|fetch failed|socket|temporar/.test(normalized)) {
    return {
      error: message,
      errorCode: "transient",
      retryable: true,
      hint: DEFAULT_ERROR_HINTS.transient,
    };
  }

  return {
    error: message,
    errorCode: "internal",
    retryable: false,
    hint: DEFAULT_ERROR_HINTS.internal,
  };
}

export function createToolError(tool, error) {
  const structuredContent = {
    schemaVersion: MCP_OUTPUT_SCHEMA_VERSION,
    tool,
    ...classifyToolError(error),
  };

  return {
    content: [{ type: "text", text: JSON.stringify(structuredContent, null, 2) }],
    structuredContent,
    isError: true,
  };
}
