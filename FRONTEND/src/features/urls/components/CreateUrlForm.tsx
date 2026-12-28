
import { useState, type FormEvent } from "react";
import { Link2, Loader2, Sparkles } from "lucide-react";
import { useUrls } from "../useUrls";

interface CreateUrlFormProps {
  onCreated: () => void;
}

export default function CreateUrlForm({ onCreated }: CreateUrlFormProps) {
  const { createUrl } = useUrls();

  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const payload: {
        url: string;
        customCode?: string;
        expiresAt?: string;
      } = { url: url.trim() };

      if (customCode.trim()) {
        payload.customCode = customCode.trim();
      }

      if (expiresAt) {
        payload.expiresAt = new Date(expiresAt).toISOString();
      }

      const result = await createUrl(payload);

      setSuccess(`Your short link is ready: ${result.shortUrl}`);
      setUrl("");
      setCustomCode("");
      setExpiresAt("");

      onCreated();
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const apiError = err as {
          response?: { data?: { message?: string } };
        };

        setError(
          apiError.response?.data?.message ||
            "Unable to create your short link. Please try again."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[var(--qurio-border)] bg-paper p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sand text-ink">
          <Link2 size={21} />
        </div>

        <div>
          <h2 className="font-display text-xl font-bold text-ink">
            Create a short link
          </h2>
          <p className="mt-1 text-sm text-[var(--qurio-muted)]">
            Make your long URLs short, clean and shareable.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-ink">
            Destination URL
          </label>
          <input
            type="url"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com/your-long-url"
            className="w-full rounded-xl border border-[var(--qurio-border)] bg-[var(--qurio-ivory)] px-4 py-3 text-sm text-ink outline-none transition focus:border-stone"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-ink">
              Custom alias{" "}
              <span className="text-[var(--qurio-muted)]">(optional)</span>
            </label>
            <input
              type="text"
              value={customCode}
              onChange={(event) => setCustomCode(event.target.value)}
              placeholder="my-custom-link"
              className="w-full rounded-xl border border-[var(--qurio-border)] bg-[var(--qurio-ivory)] px-4 py-3 text-sm text-ink outline-none transition focus:border-stone"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-ink">
              Expiration date{" "}
              <span className="text-[var(--qurio-muted)]">(optional)</span>
            </label>
            <input
              type="datetime-local"
              value={expiresAt}
              min={new Date().toISOString().slice(0, 16)}
              onChange={(event) => setExpiresAt(event.target.value)}
              className="w-full rounded-xl border border-[var(--qurio-border)] bg-[var(--qurio-ivory)] px-4 py-3 text-sm text-ink outline-none transition focus:border-stone"
            />
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </p>
        )}

        {success && (
          <p className="break-all rounded-lg bg-green-500/10 px-4 py-3 text-sm text-green-600">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3.5 text-sm font-semibold text-ivory transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <Sparkles size={17} />
              Create short link
            </>
          )}
        </button>
      </form>
    </section>
  );
}
