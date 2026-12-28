
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Link2,
  BarChart3,
  QrCode,
  Share2,
  MessageCircle,
} from "lucide-react";

import { useUrls } from "../useUrls";
import QRCodeModal from "./QRCodeModal";

const SHORT_URL_BASE =
  import.meta.env.VITE_SHORT_URL_BASE || "http://localhost:5001";

interface UrlListProps {
  refreshKey: number;
  onChanged: () => void;
}

export default function UrlList({
  refreshKey,
  onChanged,
}: UrlListProps) {
  const navigate = useNavigate();

  const {
    urls,
    pagination,
    loading,
    error,
    deleteUrl,
    searchUrls,
    changePage,
    refreshUrls,
  } = useUrls();

  const [search, setSearch] = useState("");
  const [copiedCode, setCopiedCode] = useState("");
  const [deletingCode, setDeletingCode] = useState("");

  const [qrUrl, setQrUrl] = useState<{
    shortCode: string;
    shortUrl: string;
  } | null>(null);

  const isFirstSearch = useRef(true);

  useEffect(() => {
    if (isFirstSearch.current) {
      isFirstSearch.current = false;
      return;
    }

    const timeout = window.setTimeout(() => {
      void searchUrls(search);
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [search, searchUrls]);

  useEffect(() => {
    if (refreshKey > 0) {
      void refreshUrls();
    }
  }, [refreshKey, refreshUrls]);

  const handleCopy = async (shortCode: string) => {
    try {
      await navigator.clipboard.writeText(
        `${SHORT_URL_BASE}/${shortCode}`
      );

      setCopiedCode(shortCode);

      setTimeout(() => {
        setCopiedCode("");
      }, 2000);
    } catch {
      console.error("Failed to copy short URL");
    }
  };

  const handleShare = async (shortCode: string) => {
    const shortUrl = `${SHORT_URL_BASE}/${shortCode}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Check out this link",
          text: "Here's a shortened link shared using QURIO:",
          url: shortUrl,
        });
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          console.error("Native sharing failed:", err);
        }
      }
    } else {
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
        `Check out this link: ${shortUrl}`
      )}`;

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleWhatsAppShare = (shortCode: string) => {
    const shortUrl = `${SHORT_URL_BASE}/${shortCode}`;

    const message = `Check out this link: ${shortUrl}`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
      message
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const handleDelete = async (shortCode: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this short link?"
    );

    if (!confirmed) return;

    try {
      setDeletingCode(shortCode);
      await deleteUrl(shortCode);
      onChanged();
    } catch {
      // The useUrls hook handles the error.
    } finally {
      setDeletingCode("");
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const getExpirationStatus = (expiresAt?: string | null) => {
    if (!expiresAt) {
      return {
        label: "Never expires",
        className: "bg-sand text-ink",
      };
    }

    if (new Date(expiresAt).getTime() <= Date.now()) {
      return {
        label: "Expired",
        className: "bg-red-500/10 text-red-500",
      };
    }

    return {
      label: "Active",
      className: "bg-green-500/10 text-green-600",
    };
  };

  return (
    <section className="mt-8 rounded-2xl border border-[var(--qurio-border)] bg-paper p-6 shadow-sm sm:p-8">
      {/* Header and search */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-bold text-ink">
              Your links
            </h2>

            {loading && urls.length > 0 && (
              <Loader2
                size={15}
                className="animate-spin text-[var(--qurio-muted)]"
                aria-label="Updating links"
              />
            )}
          </div>

          <p className="mt-1 text-sm text-[var(--qurio-muted)]">
            Manage and track all your shortened URLs.
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--qurio-muted)]"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your links..."
            className="w-full rounded-xl border border-[var(--qurio-border)] bg-[var(--qurio-ivory)] py-3 pl-10 pr-4 text-sm text-ink outline-none transition focus:border-stone"
          />
        </div>
      </div>

      {/* Error message */}
      {error && (
        <p className="mb-5 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-500">
          {error}
        </p>
      )}

      {/* Loading and empty states */}
      {loading && urls.length === 0 ? (
        <div className="flex justify-center py-16">
          <Loader2
            size={28}
            className="animate-spin text-stone-500"
          />
        </div>
      ) : urls.length === 0 ? (
        <div className="py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sand text-ink">
            <Link2 size={24} />
          </div>

          <h3 className="mt-5 font-display text-lg font-semibold text-ink">
            {search
              ? "No matching links found."
              : "No links created yet."}
          </h3>

          <p className="mt-2 text-sm text-[var(--qurio-muted)]">
            {search
              ? "Try searching with a different URL or short code."
              : "Create your first short link above to get started."}
          </p>
        </div>
      ) : (
        <>
          {/* URL table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead>
                <tr className="border-b border-[var(--qurio-border)] text-xs uppercase tracking-wider text-[var(--qurio-muted)]">
                  <th className="px-4 py-4 font-medium">
                    Short link
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Destination
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Clicks
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Created
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Expiration
                  </th>

                  <th className="px-4 py-4 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {urls.map((url) => {
                  const shortUrl = `${SHORT_URL_BASE}/${url.shortCode}`;
                  const expiration = getExpirationStatus(url.expiresAt);

                  return (
                    <tr
                      key={url._id}
                      className="border-b border-[var(--qurio-border)] last:border-0 transition hover:bg-[var(--qurio-ivory)]"
                    >
                      <td className="px-4 py-5">
                        <p className="font-medium text-ink">
                          /{url.shortCode}
                        </p>

                        <p className="mt-1 max-w-[180px] truncate text-xs text-[var(--qurio-muted)]">
                          {shortUrl}
                        </p>
                      </td>

                      <td className="max-w-[220px] px-4 py-5">
                        <a
                          href={url.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={url.originalUrl}
                          className="flex items-center gap-2 text-sm text-[var(--qurio-muted)] transition hover:text-ink"
                        >
                          <span className="max-w-[180px] truncate">
                            {url.originalUrl}
                          </span>

                          <ExternalLink size={14} className="shrink-0" />
                        </a>
                      </td>

                      <td className="px-4 py-5 text-sm font-medium text-ink">
                        {url.clicks}
                      </td>

                      <td className="px-4 py-5 text-sm text-[var(--qurio-muted)]">
                        {formatDate(url.createdAt)}
                      </td>

                      <td className="px-4 py-5">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${expiration.className}`}
                          >
                            {expiration.label}
                          </span>

                          {url.expiresAt && (
                            <span className="whitespace-nowrap text-xs text-[var(--qurio-muted)]">
                              {formatDate(url.expiresAt)}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() =>
                              navigate(
                                `/dashboard/analytics/${encodeURIComponent(url.shortCode)}`
                              )
                            }
                            title="View analytics"
                            aria-label="View analytics"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--qurio-border)] text-[var(--qurio-muted)] transition hover:bg-sand hover:text-ink"
                          >
                            <BarChart3 size={16} />
                          </button>

                          <button
                            onClick={() =>
                              setQrUrl({
                                shortCode: url.shortCode,
                                shortUrl,
                              })
                            }
                            title="Generate QR code"
                            aria-label="Generate QR code"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--qurio-border)] text-[var(--qurio-muted)] transition hover:bg-sand hover:text-ink"
                          >
                            <QrCode size={16} />
                          </button>

                          <button
                            onClick={() => void handleShare(url.shortCode)}
                            title="Share link"
                            aria-label="Share link"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--qurio-border)] text-[var(--qurio-muted)] transition hover:bg-sand hover:text-ink"
                          >
                            <Share2 size={16} />
                          </button>

                          <button
                            onClick={() => handleWhatsAppShare(url.shortCode)}
                            title="Share on WhatsApp"
                            aria-label="Share on WhatsApp"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--qurio-border)] text-[var(--qurio-muted)] transition hover:bg-green-500/10 hover:text-green-600"
                          >
                            <MessageCircle size={16} />
                          </button>

                          <button
                            onClick={() => void handleCopy(url.shortCode)}
                            title="Copy short link"
                            aria-label="Copy short link"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--qurio-border)] text-[var(--qurio-muted)] transition hover:bg-sand hover:text-ink"
                          >
                            {copiedCode === url.shortCode ? (
                              <Check size={16} />
                            ) : (
                              <Copy size={16} />
                            )}
                          </button>

                          <button
                            onClick={() => void handleDelete(url.shortCode)}
                            disabled={deletingCode === url.shortCode}
                            title="Delete link"
                            aria-label="Delete link"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--qurio-border)] text-[var(--qurio-muted)] transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50"
                          >
                            {deletingCode === url.shortCode ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-[var(--qurio-border)] pt-5 sm:flex-row">
            <p className="text-sm text-[var(--qurio-muted)]">
              Showing {urls.length} of {pagination.totalUrls} links
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={() =>
                  void changePage(pagination.currentPage - 1)
                }
                disabled={pagination.currentPage <= 1}
                className="flex h-9 items-center gap-1 rounded-lg border border-[var(--qurio-border)] px-3 text-sm text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="text-sm text-[var(--qurio-muted)]">
                {pagination.currentPage} /{" "}
                {Math.max(pagination.totalPages, 1)}
              </span>

              <button
                onClick={() =>
                  void changePage(pagination.currentPage + 1)
                }
                disabled={
                  pagination.currentPage >= pagination.totalPages
                }
                className="flex h-9 items-center gap-1 rounded-lg border border-[var(--qurio-border)] px-3 text-sm text-ink transition hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* QR code modal */}
      {qrUrl && (
        <QRCodeModal
          shortUrl={qrUrl.shortUrl}
          shortCode={qrUrl.shortCode}
          onClose={() => setQrUrl(null)}
        />
      )}
    </section>
  );
}
