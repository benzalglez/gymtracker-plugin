export class ApiRequestError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, status: number, code = "api_request_error") {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

export class NetworkCliError extends Error {
  readonly code = "network_error";

  constructor(baseUrl: string, cause: unknown) {
    const causeMessage = cause instanceof Error ? cause.message : String(cause);
    super(`Network request to ${baseUrl} failed: ${causeMessage}`);
    this.name = "NetworkCliError";
  }
}
