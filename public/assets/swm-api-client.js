// D55 vinculación: one authenticated API transport owner for student and
// teacher shells. Page adapters keep their existing user-facing contracts
// (return object vs throw, messages, role sets); token race, abort timeout,
// Authorization header, JSON parsing and network classification live here.
(function (global) {
  "use strict";
  async function request(options) {
    const o = options || {};
    const user = o.user;
    const method = o.method || "GET";
    const path = String(o.path || "");
    const timeoutMs = Number.isFinite(o.timeoutMs) && o.timeoutMs > 0
      ? o.timeoutMs
      : (path.includes("/api/ai/") ? 45000 : 15000);
    if (!user || typeof user.getIdToken !== "function") {
      return { ok: false, status: 0, json: null, timedOut: false, errorKind: "no-user" };
    }
    const ctl = typeof global.AbortController === "function" ? new global.AbortController() : null;
    let timedOut = false;
    const timer = ctl ? setTimeout(() => { timedOut = true; ctl.abort(); }, timeoutMs) : null;
    try {
      const token = await Promise.race([
        user.getIdToken(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), timeoutMs)),
      ]);
      const hasBody = o.omitFalsyBody ? Boolean(o.body) : o.body !== undefined;
      const headers = { Authorization: "Bearer " + token };
      if (o.jsonContentType === "always" || (o.jsonContentType !== "never" && hasBody)) {
        headers["content-type"] = "application/json";
      }
      const response = await global.fetch(path, {
        method,
        signal: ctl ? ctl.signal : undefined,
        headers,
        body: hasBody ? JSON.stringify(o.body) : undefined,
      });
      let json;
      try { json = await response.json(); }
      catch (error) {
        if (timedOut) throw error;
        json = o.jsonFallback === null ? null : {};
      }
      return { ok: response.ok, status: response.status, json, timedOut: false, errorKind: "" };
    } catch (error) {
      const timeout = timedOut || (error && (error.message === "timeout" || error.name === "AbortError"));
      return {
        ok: false,
        status: 0,
        json: null,
        timedOut: Boolean(timeout),
        errorKind: timeout ? "timeout" : "network",
      };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // Role vinculación: null = identity not confirmed (retry, never expel as
  // student); false = confirmed role outside the page's allowed set.
  async function me(user, options) {
    const o = options || {};
    const result = await request({ user, path: "/api/me", timeoutMs: 15000, jsonFallback: null });
    /* Nano Banana: callers separate 401 / 403 / network without
       re-implementing transport. */
    global.SWM_API_LAST_ME = { status: result.status, errorKind: result.errorKind };
    const json = result.json;
    if (!result.ok || !json || typeof json.role !== "string") return null;
    if (typeof o.onRole === "function") o.onRole(json.role, json);
    const roles = Array.isArray(o.roles) ? o.roles : ["owner", "teacher", "assistant"];
    return roles.includes(json.role);
  }

  global.SWM_API = Object.freeze({ request, me });
})(typeof window !== "undefined" ? window : globalThis);
