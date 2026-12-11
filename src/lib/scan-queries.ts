import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { countByLevel, loadScans } from "./scan-store";
import type { ScanResult } from "./scan-types";

export interface HistoryData {
  scans: ScanResult[];
  counts: { total: number; low: number; medium: number; high: number };
}

// Browser-only: reads the signed-in user's own scans from this browser's storage.
export const historyQuery = queryOptions({
  queryKey: ["scans", "history"],
  queryFn: async (): Promise<HistoryData> => {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user.id;
    const scans = userId ? loadScans(userId) : [];
    return { scans, counts: countByLevel(scans) };
  },
});
