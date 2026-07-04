import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return { isAdmin: !!data };
  });

export const isAdminQuery = (userId?: string | null) =>
  queryOptions({
    queryKey: ["is-admin", userId ?? "anon"],
    queryFn: () => getIsAdmin(),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
