// Fonction convertir lead anonyme en utilisateur inscrit
import { createClient } from "npm:@supabase/supabase-js@2";
import { HttpError } from "../_shared/http.ts";

export const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_ANON_KEY") || ""
);

Deno.serve(async (req: Request) => {
  try {
    const body = await req.json();
    const { lead_id, user_email, user_name } = body;

    if (!lead_id || !user_email) {
      throw new HttpError(400, "missing_params", "lead_id et email requis.");
    }

    const result = await supabase.rpc("convert_lead_to_user", {
      p_lead_id: lead_id,
      p_user_email: user_email,
      p_user_name: user_name,
    });

    return json({ ok: true, result }, 200, { "Access-Control-Allow-Origin": "*" });
  } catch (err: any) {
    const code = err.status || 500;
    return json({ ok: false, error: err.message || "Erreur serveur" }, code, { "Access-Control-Allow-Origin": "*" });
  }
});
