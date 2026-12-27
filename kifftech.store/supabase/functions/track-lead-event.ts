// Fonction de tracking d'événements lead depuis le frontend
import { createClient } from "npm:@supabase/supabase-js@2";
import { HttpError } from "../_shared/http.ts";

export const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_ANON_KEY") || ""
);

Deno.serve(async (req: Request) => {
  try {
    const body = await req.json();
    const { lead_id, event_type, event_data } = body;

    if (!lead_id || !event_type) {
      throw new HttpError(400, "missing_params", "lead_id et event_type requis.");
    }

    const result = await supabase.rpc("lead_track_event", {
      p_lead_id: lead_id,
      p_event_type: event_type,
      p_event_data: event_data,
    });

    return json({ ok: true, result }, 200, { "Access-Control-Allow-Origin": "*" });
  } catch (err: any) {
    const code = err.status || 500;
    return json({ ok: false, error: err.message || "Erreur serveur" }, code, { "Access-Control-Allow-Origin": "*" });
  }
});
