import { useEffect } from "react";
import { useLocation } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

/** Counts one anonymous visit per page opened: only the path is stored. */
export function PageViewTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/profile")) return;
    void supabase.from("page_views").insert({ path: pathname.slice(0, 300) });
  }, [pathname]);
  return null;
}
