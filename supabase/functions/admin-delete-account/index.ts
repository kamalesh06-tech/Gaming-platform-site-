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

    const token = authorization.slice("Bearer ".length);
    const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) {
      return Response.json({ error: "Your admin session is invalid. Please sign in again." }, { status: 401, headers: corsHeaders });
    }

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: operator, error: operatorError } = await admin
      .from("profiles").select("role").eq("id", authData.user.id).maybeSingle();
    if (operatorError || operator?.role !== "admin") {
      console.error("Admin verification failed", {
        authenticatedUserId: authData.user.id,
        profileLookupError: operatorError?.message ?? null,
        profileRole: operator?.role ?? null,
      });
      return Response.json({
        error: "Administrator verification failed.",
        diagnostic: {
          authenticated_user_id: authData.user.id,
          profile_role: operator?.role ?? null,
          profile_lookup_error: operatorError?.message ?? null,
        },
      }, { status: 403, headers: corsHeaders });
    }

    const { data: request, error: requestError } = await admin
      .from("account_deletion_requests")
      .select("id,user_id,status")
      .eq("id", request_id)
      .maybeSingle();
    if (requestError || !request) {
      return Response.json({ error: "Deletion request was not found." }, { status: 404, headers: corsHeaders });
    }
    if (request.status !== "pending") {
      return Response.json({ error: "This request has already been processed." }, { status: 409, headers: corsHeaders });
    }
    if (request.user_id === authData.user.id) {
      return Response.json({ error: "You cannot delete the currently signed-in administrator." }, { status: 400, headers: corsHeaders });
    }

    const { error: deleteError } = await admin.auth.admin.deleteUser(request.user_id);
    if (deleteError) {
      return Response.json({ error: "Supabase could not delete the account: " + deleteError.message }, { status: 500, headers: corsHeaders });
    }

    const { error: updateError } = await admin
      .from("account_deletion_requests")
      .update({ status: "approved", reviewed_at: new Date().toISOString(), reviewed_by: authData.user.id })
      .eq("id", request_id);
    if (updateError) {
      return Response.json({ error: "The account was deleted, but the request status could not be updated. Refresh the request list." }, { status: 500, headers: corsHeaders });
    }

    return Response.json({ success: true, message: "Account deleted successfully." }, { headers: corsHeaders });
  } catch (error) {
    console.error("admin-delete-account error:", error);
    return Response.json({ error: "Unexpected server error." }, { status: 500, headers: corsHeaders });
  }
});
