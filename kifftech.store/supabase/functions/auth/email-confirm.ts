// Function confirmation email
import { createClient } from "npm:@supabase/supabase-js@2";
import { HttpError } from "../_shared/http.ts";

export const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_ANON_KEY") || ""
);

Deno.serve(async (req: Request) => {
  try {
    const body = await req.json();
    const { token, type } = body;

    if (!token || !type) {
      throw new HttpError(400, "missing_params", "Token et type requis.");
    }

    const { error } = await supabase.auth.verifyOtp({
      token,
      type: type as 'signup' | 'recovery' | 'invite',
    });

    if (error) {
      const code = error.status || 400;
      throw new HttpError(code, "otp_error", error.message || "Token invalide ou expiré.");
    }

    return json({ ok: true, message: "Email confirmé avec succès." }, 200, { "Access-Control-Allow-Origin": "*" });
  } catch (err: any) {
    const code = err.status || 500;
    return json({ ok: false, error: err.message || "Erreur serveur" }, code, { "Access-Control-Allow-Origin": "*" });
  }
});
