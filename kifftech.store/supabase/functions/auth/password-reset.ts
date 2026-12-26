// Function de réinitialisation de mot de passe
import { createClient } from "npm:@supabase/supabase-js@2";
import { HttpError } from "../_shared/http.ts";

export const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_ANON_KEY") || ""
);

Deno.serve(async (req: Request) => {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email) {
      throw new HttpError(400, "missing_email", "Email requis.");
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      // URL où l'utilisateur sera redirigé après reset
      redirectTo: `${Deno.env.get("SUPABASE_URL")}/auth/callback`,
    });

    if (error) {
      const code = error.status || 500;
      throw new HttpError(code, "reset_error", error.message || "Impossible d'envoi le mail de réinitialisation.");
    }

    // Réponse générique pour éviter l'énumération d'emails
    return json({ ok: true, message: "Si cet email est associé à un compte, un lien de réinitialisation a été envoyé." }, 200, { "Access-Control-Allow-Origin": "*" });
  } catch (err: any) {
    const code = err.status || 500;
    return json({ ok: false, error: err.message || "Erreur serveur" }, code, { "Access-Control-Allow-Origin": "*" });
  }
});
