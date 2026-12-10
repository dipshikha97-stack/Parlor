import { health } from "../../../lib/actions.js";
import { json } from "../../../lib/http.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  return json(health());
}
