import { submitGuess } from "../../../../../lib/actions.js";
import { endpoint, json } from "../../../../../lib/http.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const POST = endpoint(async ({ params, body, ip }) =>
  json(
    await submitGuess({
      code: params.code,
      playerId: body.playerId,
      guess: body.guess,
      ip,
    }),
  ),
);
