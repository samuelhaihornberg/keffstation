// Function d'envoi de lien de confirmation email
import { createClient } from "npm:@supabase/supabase-js@2";
import { HttpError } from "../_shared/http.ts";

export const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_ANON_KEY") || ""
);

Deno.serve(async (req: Request) => {
  try {
    const body = await req.json();
    const { type } = body; // 'signup' ou 'recovery'

    const { data, error } = await supabase.auth.signInWithOtp({
      type,
      email: body.email,
    });

    if (error) {
      const code = error.status || 500;
      throw new HttpError(code, "send_otp_error", error.message || "Impossible d'envoyer le lien.");
    }

    return json({ ok: true, message: "Lien envoyé avec succès.", data }, 200, { "Access-Control-Allow-Origin": "*" });
  } catch (err: any) {
    const code = err.status || 500;
    return json({ ok: false, error: err.message || "Erreur serveur" }, code, { "Access-Control-Allow-Origin": "*" });
  }
});
