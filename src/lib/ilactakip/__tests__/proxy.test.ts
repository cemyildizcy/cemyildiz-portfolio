import { describe, expect, it } from "vitest";
import {
  buildUpstreamUrl,
  shouldClearSessionCookie,
  shouldSetSessionCookie,
  stripTokenFromPayload,
  validateProxyPath,
} from "../proxy";

describe("ilactakip proxy path validation & token hygiene", () => {
  it("allows strictly whitelisted paths", () => {
    expect(validateProxyPath(["health"])).toBe("health");
    expect(validateProxyPath(["auth", "status"])).toBe("auth/status");
    expect(validateProxyPath(["auth", "setup"])).toBe("auth/setup");
    expect(validateProxyPath(["auth", "login"])).toBe("auth/login");
    expect(validateProxyPath(["auth", "logout"])).toBe("auth/logout");
    expect(validateProxyPath(["auth", "pin"])).toBe("auth/pin");
    expect(validateProxyPath(["state"])).toBe("state");
    expect(validateProxyPath(["medications"])).toBe("medications");
    expect(validateProxyPath(["medications", "med_abc-123"])).toBe("medications/med_abc-123");
    expect(validateProxyPath(["logs", "set"])).toBe("logs/set");
    expect(validateProxyPath(["export"])).toBe("export");
    expect(validateProxyPath(["import"])).toBe("import");
  });

  it("rejects path traversal, SSRF, and unknown endpoints", () => {
    expect(validateProxyPath([])).toBeNull();
    expect(validateProxyPath(["..", "admin"])).toBeNull();
    expect(validateProxyPath(["medications", "../secret"])).toBeNull();
    expect(validateProxyPath(["medications", "id", "extra"])).toBeNull();
    expect(validateProxyPath(["auth", "evil"])).toBeNull();
    expect(validateProxyPath(["http://169.254.169.254"])).toBeNull();
    expect(validateProxyPath(["medications", "a%2Fb"])).toBeNull();
    expect(validateProxyPath(["logs", "delete"])).toBeNull();
  });

  it("builds upstream URL with only validated state date params", () => {
    const params = new URLSearchParams({
      from: "2026-11-25",
      to: "2026-12-08",
      evil: "1",
    });
    expect(buildUpstreamUrl("https://gundemai-api.cemyildiz.net/ilactakip/", "state", params)).toBe(
      "https://gundemai-api.cemyildiz.net/ilactakip/v1/state?from=2026-11-25&to=2026-12-08",
    );

    const badParams = new URLSearchParams({ from: "not-a-date" });
    expect(buildUpstreamUrl("http://127.0.0.1:3200", "state", badParams)).toBe(
      "http://127.0.0.1:3200/v1/state",
    );
  });

  it("strips raw token from auth payloads before returning to browser", () => {
    const { sanitized, token } = stripTokenFromPayload({
      ok: true,
      token: "super-secret-session-token",
    });
    expect(token).toBe("super-secret-session-token");
    expect(sanitized).toEqual({ ok: true });
    expect(JSON.stringify(sanitized)).not.toContain("super-secret-session-token");
  });

  it("identifies cookie set and clear routes accurately", () => {
    expect(shouldSetSessionCookie("auth/setup", "POST")).toBe(true);
    expect(shouldSetSessionCookie("auth/login", "POST")).toBe(true);
    expect(shouldSetSessionCookie("auth/login", "GET")).toBe(false);
    expect(shouldSetSessionCookie("state", "GET")).toBe(false);
    expect(shouldClearSessionCookie("auth/logout", "POST")).toBe(true);
    expect(shouldClearSessionCookie("auth/logout", "GET")).toBe(false);
  });
});
