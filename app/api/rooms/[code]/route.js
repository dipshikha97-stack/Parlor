import { viewRoom } from "../../../../lib/actions.js";
import { endpoint, json } from "../../../../lib/http.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const GET = endpoint(async ({ req, params }) =>
  json(
    await viewRoom({
      code: params.code,
      playerId: req.nextUrl.searchParams.get("playerId"),
    }),
  ),
);
