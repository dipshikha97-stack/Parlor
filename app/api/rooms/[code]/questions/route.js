import { ask } from "../../../../../lib/actions.js";
import { endpoint, json } from "../../../../../lib/http.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const POST = endpoint(async ({ params, body, ip }) =>
  json(await ask({ code: params.code, playerId: body.playerId, question: body.question, ip })),
);
