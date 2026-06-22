import { afterEach, describe, expect, it, vi } from "vitest";
import { GymtrackerApiClient } from "../src/client.js";
import { ApiRequestError } from "../src/errors.js";

function mockFetch(impl: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  return vi.spyOn(globalThis, "fetch").mockImplementation((input, init) =>
    Promise.resolve(impl(String(input), init as RequestInit)),
  );
}

afterEach(() => vi.restoreAllMocks());

describe("GymtrackerApiClient", () => {
  it("sends the bearer token and strips a trailing slash from the base URL", async () => {
    const spy = mockFetch(() => new Response(JSON.stringify({ user: { id: "u1" } }), {
      status: 200, headers: { "Content-Type": "application/json" },
    }));
    const client = new GymtrackerApiClient({ apiUrl: "https://gym.test/", token: "tok" });
    await client.me();
    const [url, init] = spy.mock.calls[0]!;
    expect(url).toBe("https://gym.test/api/me");
    expect(new Headers(init!.headers).get("Authorization")).toBe("Bearer tok");
  });

  it("builds query strings for session filters", async () => {
    const spy = mockFetch(() => new Response(JSON.stringify({ sessions: [] }), {
      status: 200, headers: { "Content-Type": "application/json" },
    }));
    const client = new GymtrackerApiClient({ apiUrl: "https://gym.test", token: "t" });
    await client.listSessions({ status: "completed", limit: 5 });
    expect(String(spy.mock.calls[0]![0])).toBe(
      "https://gym.test/api/sessions/details?status=completed&limit=5",
    );
  });

  it("maps non-OK responses to ApiRequestError with code + status", async () => {
    mockFetch(() => new Response(JSON.stringify({ error: { code: "not_found", message: "nope" } }), {
      status: 404, headers: { "Content-Type": "application/json" },
    }));
    const client = new GymtrackerApiClient({ apiUrl: "https://gym.test", token: "t" });
    await expect(client.getSession("x")).rejects.toMatchObject({
      name: "ApiRequestError", status: 404, code: "not_found",
    });
    await expect(client.getSession("x")).rejects.toBeInstanceOf(ApiRequestError);
  });

  it("returns undefined for 204 responses (deletes)", async () => {
    mockFetch(() => new Response(null, { status: 204 }));
    const client = new GymtrackerApiClient({ apiUrl: "https://gym.test", token: "t" });
    await expect(client.deleteSession("x")).resolves.toBeUndefined();
  });
});
