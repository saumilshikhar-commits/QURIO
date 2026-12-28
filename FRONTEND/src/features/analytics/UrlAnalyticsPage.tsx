
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  MousePointerClick,
  CalendarDays,
  Link2,
  Loader2,
  RefreshCw,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  getUrlAnalytics,
  getClickAnalytics,
  type ClickAnalytics,
} from "../urls/urlService";

interface UrlDetails {
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  clicks: number;
  createdAt: string;
  expiresAt?: string | null;
  isExpired: boolean;
}

type DateRange = "7" | "30" | "90" | "custom";

interface DailyClick {
  date: string;
  clicks: number;
}

const SHORT_URL_BASE =
  import.meta.env.VITE_SHORT_URL_BASE || "http://localhost:5001";

const toDateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateRange = (days: number) => {
  const end = new Date();
  const start = new Date();

  start.setDate(start.getDate() - (days - 1));

  return {
    from: toDateInputValue(start),
    to: toDateInputValue(end),
  };
};

// Convert local calendar dates into inclusive ISO date boundaries.
const toStartOfDayISO = (date: string) =>
  new Date(`${date}T00:00:00`).toISOString();

const toEndOfDayISO = (date: string) =>
  new Date(`${date}T23:59:59.999`).toISOString();

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const buildDailyClicks = (
  analytics: ClickAnalytics,
  from: string,
  to: string
): DailyClick[] => {
  const clicksByDate = new Map(
    analytics.dailyClicks.map((item) => [item._id, item.clicks])
  );

  const result: DailyClick[] = [];
  const current = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);

  while (current <= end) {
    const date = toDateInputValue(current);

    result.push({
      date,
      clicks: clicksByDate.get(date) ?? 0,
    });

    current.setDate(current.getDate() + 1);
  }

  return result;
};

export default function UrlAnalyticsPage() {
  const { shortCode } = useParams<{ shortCode: string }>();
  const navigate = useNavigate();

  const initialRange = getDateRange(30);

  const [url, setUrl] = useState<UrlDetails | null>(null);
  const [analytics, setAnalytics] = useState<ClickAnalytics | null>(null);

  const [range, setRange] = useState<DateRange>("30");
  const [startDate, setStartDate] = useState(initialRange.from);
  const [endDate, setEndDate] = useState(initialRange.to);

  const [urlLoading, setUrlLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [urlError, setUrlError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");

  const fetchUrlDetails = useCallback(async () => {
    if (!shortCode) return;

    try {
      setUrlLoading(true);
      setUrlError("");

      const data = await getUrlAnalytics(shortCode);
      setUrl(data);
    } catch (error) {
      console.error("Failed to load URL details:", error);
      setUrlError("Unable to load this link. Please try again.");
    } finally {
      setUrlLoading(false);
    }
  }, [shortCode]);

  const fetchAnalytics = useCallback(async () => {
    if (!shortCode) return;

    if (!startDate || !endDate || startDate > endDate) {
      setAnalyticsError("Please select a valid date range.");
      setAnalyticsLoading(false);
      return;
    }

    try {
      setAnalyticsLoading(true);
      setAnalyticsError("");

      const data = await getClickAnalytics(
        shortCode,
        toStartOfDayISO(startDate),
        toEndOfDayISO(endDate)
      );

      setAnalytics(data);
    } catch (error) {
      console.error("Failed to load click analytics:", error);
      setAnalyticsError("Unable to load click analytics. Please try again.");
    } finally {
      setAnalyticsLoading(false);
    }
  }, [shortCode, startDate, endDate]);

  useEffect(() => {
    void fetchUrlDetails();
  }, [fetchUrlDetails]);

  useEffect(() => {
    void fetchAnalytics();
  }, [fetchAnalytics]);

  const chartData = useMemo(() => {
    if (!analytics) return [];

    return buildDailyClicks(analytics, startDate, endDate);
  }, [analytics, startDate, endDate]);

  const totalClicksInRange = useMemo(
    () => chartData.reduce((total, item) => total + item.clicks, 0),
    [chartData]
  );

  const handleRangeChange = (nextRange: DateRange) => {
    setRange(nextRange);

    if (nextRange !== "custom") {
      const days = Number(nextRange);
      const dates = getDateRange(days);

      setStartDate(dates.from);
      setEndDate(dates.to);
    }
  };

  const handleCustomDateChange = (
    field: "start" | "end",
    value: string
  ) => {
    setRange("custom");

    if (field === "start") {
      setStartDate(value);
    } else {
      setEndDate(value);
    }
  };

  const handleCopy = async () => {
    if (!url) return;

    try {
      await navigator.clipboard.writeText(
        `${SHORT_URL_BASE}/${url.shortCode}`
      );
    } catch (error) {
      console.error("Failed to copy short URL:", error);
    }
  };

  if (urlLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-ink">
        <Loader2 className="animate-spin" size={30} />
        <span className="ml-3 text-sm text-[var(--qurio-muted)]">
          Loading link analytics...
        </span>
      </div>
    );
  }

  if (urlError || !url) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-ivory px-6 text-center text-ink">
        <AlertCircle size={36} className="text-red-500" />
        <h1 className="mt-4 font-display text-2xl font-bold">
          Unable to load analytics
        </h1>
        <p className="mt-2 text-sm text-[var(--qurio-muted)]">
          {urlError || "This link could not be found."}
        </p>
        <button
          onClick={() => navigate("/dashboard")}
          className="mt-6 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-ivory"
        >
          Back to dashboard
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-ivory px-4 py-8 text-ink sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/dashboard")}
            className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--qurio-muted)] transition hover:text-ink"
          >
            <ArrowLeft size={17} />
            Back to dashboard
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--qurio-muted)]">
                QURIO / Link analytics
              </p>

              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Link performance
              </h1>

              <p className="mt-2 text-sm text-[var(--qurio-muted)]">
                Track clicks and understand how your link performs.
              </p>
            </div>

            <button
              onClick={() => {
                void fetchUrlDetails();
                void fetchAnalytics();
              }}
              disabled={analyticsLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--qurio-border)] bg-paper px-4 py-3 text-sm font-medium text-ink transition hover:bg-sand disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={analyticsLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* URL information */}
        <section className="mb-6 rounded-2xl border border-[var(--qurio-border)] bg-paper p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--qurio-muted)]">
                Short link
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="font-display text-xl font-bold">
                  {url.shortUrl || `${SHORT_URL_BASE}/${url.shortCode}`}
                </span>

                <button
                  onClick={() => void handleCopy()}
                  className="rounded-lg border border-[var(--qurio-border)] px-3 py-1.5 text-xs font-medium transition hover:bg-sand"
                >
                  Copy
                </button>

                <a
                  href={`${SHORT_URL_BASE}/${url.shortCode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open short link"
                  className="text-[var(--qurio-muted)] transition hover:text-ink"
                >
                  <ExternalLink size={16} />
                </a>
              </div>

              <p className="mt-3 max-w-2xl truncate text-sm text-[var(--qurio-muted)]">
                Destination: {url.originalUrl}
              </p>
            </div>

            <div className="shrink-0">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  url.isExpired
                    ? "bg-red-500/10 text-red-500"
                    : "bg-green-500/10 text-green-600"
                }`}
              >
                {url.isExpired ? "Expired" : "Active"}
              </span>
              <p className="mt-3 text-xs text-[var(--qurio-muted)]">
                Created {formatDate(url.createdAt)}
              </p>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[var(--qurio-border)] bg-paper p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--qurio-muted)]">
                Total lifetime clicks
              </p>
              <MousePointerClick
                size={20}
                className="text-[var(--qurio-muted)]"
              />
            </div>

            <p className="mt-4 font-display text-4xl font-bold tabular-nums">
              {url.clicks.toLocaleString("en-IN")}
            </p>

            <p className="mt-2 text-xs text-[var(--qurio-muted)]">
              All-time clicks received by this link
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--qurio-border)] bg-paper p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--qurio-muted)]">
                Clicks in selected period
              </p>
              <TrendingUp
                size={20}
                className="text-[var(--qurio-muted)]"
              />
            </div>

            <p className="mt-4 font-display text-4xl font-bold tabular-nums">
              {analyticsLoading
                ? "—"
                : totalClicksInRange.toLocaleString("en-IN")}
            </p>

            <p className="mt-2 text-xs text-[var(--qurio-muted)]">
              {range === "custom"
                ? "Based on your custom date range"
                : `Based on the last ${range} days`}
            </p>
          </div>
        </section>

        {/* Click analytics chart */}
        <section className="rounded-2xl border border-[var(--qurio-border)] bg-paper p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div>
              <div className="flex items-center gap-2">
                <CalendarDays
                  size={19}
                  className="text-[var(--qurio-muted)]"
                />
                <h2 className="font-display text-xl font-bold">
                  Click activity
                </h2>
              </div>

              <p className="mt-2 text-sm text-[var(--qurio-muted)]">
                Daily clicks over your selected period.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["7", "30", "90"] as const).map((days) => (
                <button
                  key={days}
                  onClick={() => handleRangeChange(days)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                    range === days
                      ? "bg-ink text-ivory"
                      : "border border-[var(--qurio-border)] text-[var(--qurio-muted)] hover:bg-sand hover:text-ink"
                  }`}
                >
                  {days} days
                </button>
              ))}

              <button
                onClick={() => handleRangeChange("custom")}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  range === "custom"
                    ? "bg-ink text-ivory"
                    : "border border-[var(--qurio-border)] text-[var(--qurio-muted)] hover:bg-sand hover:text-ink"
                }`}
              >
                Custom
              </button>
            </div>
          </div>

          {/* Custom date selection */}
          {range === "custom" && (
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end">
              <div>
                <label className="mb-2 block text-xs font-medium text-[var(--qurio-muted)]">
                  From
                </label>
                <input
                  type="date"
                  value={startDate}
                  max={endDate}
                  onChange={(event) =>
                    handleCustomDateChange("start", event.target.value)
                  }
                  className="rounded-lg border border-[var(--qurio-border)] bg-[var(--qurio-ivory)] px-3 py-2 text-sm text-ink outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-[var(--qurio-muted)]">
                  To
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  max={toDateInputValue(new Date())}
                  onChange={(event) =>
                    handleCustomDateChange("end", event.target.value)
                  }
                  className="rounded-lg border border-[var(--qurio-border)] bg-[var(--qurio-ivory)] px-3 py-2 text-sm text-ink outline-none"
                />
              </div>
            </div>
          )}

          <div className="mt-8">
            {analyticsLoading ? (
              <div className="flex h-[320px] items-center justify-center gap-3 text-sm text-[var(--qurio-muted)]">
                <Loader2 size={22} className="animate-spin" />
                Loading click activity...
              </div>
            ) : analyticsError ? (
              <div className="flex h-[320px] flex-col items-center justify-center text-center">
                <AlertCircle size={28} className="text-red-500" />
                <p className="mt-3 text-sm text-red-500">
                  {analyticsError}
                </p>
                <button
                  onClick={() => void fetchAnalytics()}
                  className="mt-4 rounded-lg border border-[var(--qurio-border)] px-4 py-2 text-sm hover:bg-sand"
                >
                  Try again
                </button>
              </div>
            ) : chartData.length === 0 ? (
              <div className="flex h-[320px] flex-col items-center justify-center text-center">
                <Link2
                  size={30}
                  className="text-[var(--qurio-muted)]"
                />
                <p className="mt-4 font-medium">
                  No click activity yet
                </p>
                <p className="mt-2 text-sm text-[var(--qurio-muted)]">
                  Clicks on this link will appear here.
                </p>
              </div>
            ) : (
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: 12,
                      left: -18,
                      bottom: 5,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="qurioClickGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#A8A29E"
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="95%"
                          stopColor="#A8A29E"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke="var(--qurio-border)"
                      strokeDasharray="4 4"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="date"
                      tickFormatter={(value: string) =>
                        new Date(`${value}T00:00:00`).toLocaleDateString(
                          "en-IN",
                          { day: "numeric", month: "short" }
                        )
                      }
                      tick={{ fill: "#A8A29E", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={25}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#A8A29E", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={35}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "var(--qurio-paper)",
                        border: "1px solid var(--qurio-border)",
                        borderRadius: "12px",
                        color: "var(--qurio-ink)",
                      }}
                      labelFormatter={(value) =>
                        formatDate(String(value) + "T00:00:00")
                      }
                      formatter={(value) => [
                        Number(value ?? 0),
                        "Clicks",
                      ]}
                    />

                    <Area
                      type="monotone"
                      dataKey="clicks"
                      stroke="#78716C"
                      strokeWidth={2.5}
                      fill="url(#qurioClickGradient)"
                      activeDot={{
                        r: 5,
                        strokeWidth: 0,
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {!analyticsLoading && !analyticsError && analytics && (
            <div className="mt-6 flex flex-col justify-between gap-2 border-t border-[var(--qurio-border)] pt-5 text-xs text-[var(--qurio-muted)] sm:flex-row">
              <span>
                Showing {formatDate(startDate)} – {formatDate(endDate)}
              </span>
              <span>
                {chartData.length} days · {totalClicksInRange} clicks
              </span>
            </div>
          )}
        </section>

        {/* Link details */}
        <section className="mt-6 rounded-2xl border border-[var(--qurio-border)] bg-paper p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold">
            Link details
          </h2>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-[var(--qurio-muted)]">
                Short code
              </p>
              <p className="mt-1 text-sm font-medium">
                {url.shortCode}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--qurio-muted)]">
                Created on
              </p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(url.createdAt)}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--qurio-muted)]">
                Expiration
              </p>
              <p className="mt-1 text-sm font-medium">
                {url.expiresAt ? formatDate(url.expiresAt) : "Never"}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--qurio-muted)]">
                Link status
              </p>
              <p className="mt-1 text-sm font-medium">
                {url.isExpired ? "Expired" : "Active"}
              </p>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
