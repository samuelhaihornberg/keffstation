// Connexion KiffTech - avec conversion lead anonyme → utilisateur
import { createClient } from "npm:@supabase/supabase-js@2";
import { HttpError } from "../_shared/http.ts";

export const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_ANON_KEY") || ""
);

Deno.serve(async (req: Request) => {
  try {
    const body = await req.json();
    const { email, password, convert_lead } = body;

    if (!email || !password) {
      throw new HttpError(400, "missing_credentials", "Email et mot de passe requis.");
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const code = error.status || 400;
      throw new HttpError(code, "auth_error", error.message || "Échec de la connexion.");
    }

    // Si l'utilisateur se connecte et qu'un lead anonyme lui était associé,
    // on convertit le lead en utilisateur enregistré
    if (data.user && convert_lead !== false) {
      await supabase.rpc("convert_lead_to_user", {
        p_lead_id: data.user.id,
        p_user_email: email,
        p_user_name: data.user.email,
      });
    }

    // Mettre à jour ou créer les stats utilisateur
    if (data.user) {
      await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/update-user-stats`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: data.user.id, amount_cents: 0, event_type: "login" }),
      });
    }

    return json({ ok: true, user: data.user, session: data.session }, 200, { "Access-Control-Allow-Origin": "*" });
  } catch (err: any) {
    const code = err.status || 500;
    return json({ ok: false, error: err.message || "Erreur serveur" }, code, { "Access-Control-Allow-Origin": "*" });
  }
});
