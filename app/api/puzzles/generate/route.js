import { generatePuzzle } from "../../../../lib/actions.js";
import { endpoint, json } from "../../../../lib/http.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const POST = endpoint(async ({ ip }) => json(await generatePuzzle({ ip }), 201));
