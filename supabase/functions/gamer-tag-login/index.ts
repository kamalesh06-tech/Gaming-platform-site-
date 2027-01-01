import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response("Method not allowed", {
      status: 405,
      headers: corsHeaders,
    });
  }

  try {
    const { identifier, password } = await req.json();

    if (
      typeof identifier !== "string" ||
      typeof password !== "string" ||
      !identifier.trim() ||
      !password
    ) {
      return Response.json(
        { error: "Enter your Gamer ID/email and password." },
        { status: 400, headers: corsHeaders }
      );
    }

    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!url || !anonKey || !serviceKey) {
      console.error("Login configuration missing:", {
        url: !!url,
        anonKey: !!anonKey,
        serviceKey: !!serviceKey,
      });

      return Response.json(
        { error: "Login service configuration error." },
        { status: 500, headers: corsHeaders }
      );
    }

    let email = identifier.trim();

    if (!email.includes("@")) {
      const admin = createClient(url, serviceKey, {
        auth: { persistSession: false },
      });

      const { data, error } = await admin.rpc(
        "lookup_gamer_tag_email",
        { p_gamer_tag: email }
      );

      if (error || !data) {
        console.error("Gamer ID lookup failed:", {
          message: error?.message,
          code: error?.code,
        });

        return Response.json(
          { error: "Invalid Gamer ID or password." },
          { status: 401, headers: corsHeaders }
        );
      }

      email = data;
    }

    const authClient = createClient(url, anonKey, {
      auth: { persistSession: false },
    });

    const { data, error } = await authClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session) {
      console.error("Auth sign-in failed:", {
        message: error?.message,
        status: error?.status,
        code: error?.code,
      });

      return Response.json(
        { error: "Invalid Gamer ID/email or password." },
        { status: 401, headers: corsHeaders }
      );
    }

    return Response.json(
      {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error(
      "Login function exception:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return Response.json(
      { error: "Unable to sign in. Please try again." },
      { status: 400, headers: corsHeaders }
    );
  }
});