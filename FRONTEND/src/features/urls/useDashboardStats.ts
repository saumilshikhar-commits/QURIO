
import { useCallback, useEffect, useState } from "react";
import {
  getDashboardStats,
  type DashboardStats,
} from "./urlService";

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUrls: 0,
    totalClicks: 0,
    topUrls: [],
    recentUrls: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch dashboard stats:", err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refreshStats: fetchStats };
}
