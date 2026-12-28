
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  LogOut,
  Link2,
  MousePointerClick,
  BarChart3,
  Sun,
  Moon,
  Loader2,
  ArrowUpRight,
  Clock3,
} from "lucide-react";

import { useAuth } from "../features/auth/AuthContext";
import { useTheme } from "../features/theme/ThemeContext";
import { useDashboardStats } from "../features/urls/useDashboardStats";

import CreateUrlForm from "../features/urls/components/CreateUrlForm";
import UrlList from "../features/urls/components/UrlList";
import QurioLogo from "../components/ui/QurioLogo";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const {
    stats,
    loading,
    error,
    refreshStats,
  } = useDashboardStats();

  const navigate = useNavigate();

  const [urlRefreshKey, setUrlRefreshKey] = useState(0);

  const handleUrlCreated = () => {
    setUrlRefreshKey((current) => current + 1);
    void refreshStats();
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const openAnalytics = (shortCode: string) => {
    navigate(
      `/dashboard/analytics/${encodeURIComponent(shortCode)}`
    );
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-ivory text-ink transition-colors duration-300">

      {/* Dashboard navigation */}
      <header className="border-b border-white/10 bg-[var(--qurio-nav)] text-[#F7F5F0]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">

          <QurioLogo className="text-[#F7F5F0] [&_span]:!text-[#F7F5F0]" />

          <div className="flex items-center gap-3 sm:gap-5">

            <span className="hidden text-sm text-[#D6D3D1] sm:block">
              {user?.email}
            </span>

            <button
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 text-[#F7F5F0] transition hover:bg-white/10"
            >
              {theme === "light" ? (
                <Moon size={18} />
              ) : (
                <Sun size={18} />
              )}
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-medium text-[#F7F5F0] transition hover:bg-white/10"
            >
              <LogOut size={16} />
              Logout
            </button>

          </div>
        </div>
      </header>

      {/* Dashboard content */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-10">

        {/* Welcome section */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[2.5px] text-stone-500">
            YOUR WORKSPACE
          </p>

          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Welcome back, {user?.name?.split(" ")[0] || "there"}.
          </h1>

          <p className="mt-4 text-sm leading-7 text-neutral-500">
            Manage your links, track engagement and make every click count.
          </p>
        </div>

        {/* Dashboard statistics */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {/* Total links */}
          <div className="rounded-2xl border border-[var(--qurio-border)] bg-paper p-7">
            <div className="flex items-center justify-between">
              <p className="text-sm text-neutral-500">Total links</p>
              <Link2 size={20} className="text-stone-500" />
            </div>

            <h2 className="mt-6 font-display text-4xl font-semibold">
              {loading ? (
                <Loader2 size={28} className="animate-spin" />
              ) : (
                stats.totalUrls
              )}
            </h2>

            <p className="mt-2 text-xs text-neutral-400">
              Your shortened URLs
            </p>
          </div>

          {/* Total clicks */}
          <div className="rounded-2xl border border-[var(--qurio-border)] bg-paper p-7">
            <div className="flex items-center justify-between">
              <p className="text-sm text-neutral-500">Total clicks</p>
              <MousePointerClick size={20} className="text-stone-500" />
            </div>

            <h2 className="mt-6 font-display text-4xl font-semibold">
              {loading ? (
                <Loader2 size={28} className="animate-spin" />
              ) : (
                stats.totalClicks
              )}
            </h2>

            <p className="mt-2 text-xs text-neutral-400">
              Engagement across your links
            </p>
          </div>

          {/* Analytics */}
          <div className="rounded-2xl border border-[var(--qurio-border)] bg-paper p-7">
            <div className="flex items-center justify-between">
              <p className="text-sm text-neutral-500">Analytics</p>
              <BarChart3 size={20} className="text-stone-500" />
            </div>

            <h2 className="mt-6 font-display text-4xl font-semibold">
              Insights
            </h2>

            <p className="mt-2 text-xs text-neutral-400">
              Understand your audience
            </p>
          </div>

        </div>

        {/* Dashboard error */}
        {error && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 px-5 py-4">
            <p className="text-sm text-red-500">{error}</p>

            <button
              onClick={() => void refreshStats()}
              className="text-sm font-semibold text-red-500 underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Create URL form */}
        <div className="mt-8">
          <CreateUrlForm onCreated={handleUrlCreated} />
        </div>

        {/* Top performing links */}
        <section className="mt-10 rounded-2xl border border-[var(--qurio-border)] bg-paper p-6 sm:p-8">

          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold">
                Top-performing links
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Your most engaging shortened URLs.
              </p>
            </div>

            <BarChart3 size={21} className="text-stone-500" />
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin text-stone-500" />
            </div>
          ) : stats.topUrls.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-500">
              No links available yet. Create your first short link to get started.
            </p>
          ) : (
            <div className="divide-y divide-[var(--qurio-border)]">
              {stats.topUrls.map((url, index) => (
                <div
                  key={url._id}
                  className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sand text-sm font-semibold text-ink">
                      {index + 1}
                    </span>

                    <div className="min-w-0">
                      <p className="font-semibold text-ink">
                        /{url.shortCode}
                      </p>
                      <p className="mt-1 truncate text-sm text-neutral-500">
                        {url.originalUrl}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="font-display text-lg font-semibold">
                        {url.clicks}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Clicks
                      </p>
                    </div>

                    <button
                      onClick={() => openAnalytics(url.shortCode)}
                      aria-label={`View analytics for ${url.shortCode}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--qurio-border)] text-neutral-500 transition hover:bg-sand hover:text-ink"
                    >
                      <ArrowUpRight size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent links */}
        <section className="mt-6 rounded-2xl border border-[var(--qurio-border)] bg-paper p-6 sm:p-8">

          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold">
                Recent links
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Your latest shortened URLs.
              </p>
            </div>

            <Clock3 size={21} className="text-stone-500" />
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin text-stone-500" />
            </div>
          ) : stats.recentUrls.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-500">
              Your recently created links will appear here.
            </p>
          ) : (
            <div className="divide-y divide-[var(--qurio-border)]">
              {stats.recentUrls.map((url) => (
                <div
                  key={url._id}
                  className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">
                      /{url.shortCode}
                    </p>
                    <p className="mt-1 truncate text-sm text-neutral-500">
                      {url.originalUrl}
                    </p>
                    <p className="mt-2 text-xs text-neutral-400">
                      Created {formatDate(url.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="font-semibold">
                        {url.clicks}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Clicks
                      </p>
                    </div>

                    <button
                      onClick={() => openAnalytics(url.shortCode)}
                      aria-label={`View analytics for ${url.shortCode}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--qurio-border)] text-neutral-500 transition hover:bg-sand hover:text-ink"
                    >
                      <ArrowUpRight size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* URL management list */}
        <UrlList
          refreshKey={urlRefreshKey}
          onChanged={() => {
            void refreshStats();
          }}
        />

      </section>
    </main>
  );
}
