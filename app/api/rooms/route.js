import { openRoom } from "../../../lib/actions.js";
import { endpoint, json } from "../../../lib/http.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const POST = endpoint(async ({ body }) =>
  json(await openRoom({ puzzleId: body.puzzleId, name: body.name }), 201),
);
