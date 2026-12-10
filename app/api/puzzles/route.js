import { listPuzzles } from "../../../lib/actions.js";
import { endpoint, json } from "../../../lib/http.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const GET = endpoint(async () => json(await listPuzzles()));
