import { HostError } from "./logic.js";

export function clientIp(req) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  return (req.headers.get("x-real-ip") || "local").slice(0, 64);
}

export function fail(error) {
  if (error instanceof HostError) {
    return Response.json(
      { error: error.message },
      { status: error.status, headers: { "cache-control": "no-store" } },
    );
  }
  console.error(error);
  return Response.json(
    { error: "Something went wrong on the host's side." },
    { status: 500, headers: { "cache-control": "no-store" } },
  );
}

export function json(data, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "no-store" } });
}

export function endpoint(fn) {
  return async (req, ctx) => {
    try {
      const params = ctx?.params ? await ctx.params : {};
      const body = req.method === "GET" ? {} : await req.json().catch(() => ({}));
      return await fn({ req, params, body, ip: clientIp(req) });
    } catch (error) {
      return fail(error);
    }
  };
}
