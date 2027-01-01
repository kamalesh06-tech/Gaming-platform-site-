import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed." }, { status: 405, headers: corsHeaders });

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return Response.json({ error: "Authentication required." }, { status: 401, headers: corsHeaders });
    }

    const { request_id } = await req.json();
    if (typeof request_id !== "string" || !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(request_id)) {
      return Response.json({ error: "A valid deletion request ID is required." }, { status: 400, headers: corsHeaders });
    }

    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) throw new Error("Server configuration is incomplete.");

    const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: authData, error: authError } = await authClient.auth.getUser(authorization.slice(7));
    if (authError || !authData.user) {
      return Response.json({ error: "Your admin session is invalid. Please sign in again." }, { status: 401, headers: corsHeaders });
    }

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: operator, error: operatorError } = await admin
      .from("profiles").select("role").eq("id", authData.user.id).maybeSingle();
    if (operatorError || operator?.role !== "admin") {
      console.error("Admin verification failed while removing request:", operatorError?.message ?? operator?.role ?? "missing profile");
      return Response.json({ error: "Administrator access is required." }, { status: 403, headers: corsHeaders });
    }

    const { data: request, error: requestError } = await admin
      .from("account_deletion_requests").select("id,status").eq("id", request_id).maybeSingle();
    if (requestError || !request) {
      return Response.json({ error: "Deletion request was not found." }, { status: 404, headers: corsHeaders });
    }
    if (request.status === "pending") {
      return Response.json({ error: "Process or reject this request before removing it." }, { status: 409, headers: corsHeaders });
    }

    const { error: deleteError } = await admin.from("account_deletion_requests").delete().eq("id", request_id);
    if (deleteError) {
      console.error("Request removal failed:", deleteError.message);
      return Response.json({ error: "Could not remove deletion request: " + deleteError.message }, { status: 500, headers: corsHeaders });
    }

    return Response.json({ success: true, message: "Deletion request removed successfully." }, { headers: corsHeaders });
  } catch (error) {
    console.error("admin-remove-deletion-request error:", error);
    return Response.json({ error: "Unexpected server error." }, { status: 500, headers: corsHeaders });
  }
});
