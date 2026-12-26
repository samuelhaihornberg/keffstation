// Inscription KiffTech - avec création automatique lead anonyme
import { createClient } from "npm:@supabase/supabase-js@2";
import { HttpError } from "../_shared/http.ts";

export const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_ANON_KEY") || ""
);

Deno.serve(async (req: Request) => {
  try {
    const body = await req.json();
    const { email, password, name } = body;

    if (!email || !password || !name) {
      throw new HttpError(400, "missing_fields", "Email, mot de passe et nom requis.");
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
        },
      },
    });

    if (error) {
      const code = error.status || 400;
      throw new HttpError(code, "signup_error", error.message || "Échec de l'inscription.");
    }

    if (data.user) {
      // Créer automatiquement un lead anonyme associé à ce nouvel utilisateur
      await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/create-anonymous-lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitor_text: data.user.id }),
      });
    }

    return json({ ok: true, user: data.user, requiresEmailVerification: data.user?.app_metadata?.requires_email_verification || false }, 200, { "Access-Control-Allow-Origin": "*" });
  } catch (err: any) {
    const code = err.status || 500;
    return json({ ok: false, error: err.message || "Erreur serveur" }, code, { "Access-Control-Allow-Organisation": "*" });
  }
});
