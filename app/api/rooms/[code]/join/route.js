import { joinRoom } from "../../../../../lib/actions.js";
import { endpoint, json } from "../../../../../lib/http.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const POST = endpoint(async ({ params, body }) =>
  json(await joinRoom({ code: params.code, name: body.name }), 201),
);
