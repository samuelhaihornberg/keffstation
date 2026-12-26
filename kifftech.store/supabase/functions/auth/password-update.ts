// Function de mise à jour de mot de passe (requiert connexion)
import { createClient } from "npm:@supabase/supabase-js@2";
import { HttpError } from "../_shared/http.ts";

export const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_ANON_KEY") || ""
);

Deno.serve(async (req: Request) => {
  try {
    // L'utilisateur doit être connecté pour changer son mot de passe
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session) {
      throw new HttpError(401, "not_authenticated", "Connexion requise.");
    }

    const body = await req.json();
    const { newPassword } = body;

    if (!newPassword) {
      throw new HttpError(400, "missing_new_password", "Nouveau mot de passe requis.");
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      const code = error.status || 500;
      throw new HttpError(code, "update_password_error", error.message || "Impossible de mettre à jour le mot de passe.");
    }

    return json({ ok: true, message: "Mot de passe mis à jour avec succès." }, 200, { "Access-Control-Allow-Origin": "*" });
  } catch (err: any) {
    const code = err.status || 500;
    return json({ ok: false, error: err.message || "Erreur serveur" }, code, { "Access-Control-Allow-Origin": "*" });
  }
});
