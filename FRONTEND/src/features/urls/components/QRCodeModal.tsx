
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, X, Loader2 } from "lucide-react";

interface QRCodeModalProps {
  shortUrl: string;
  shortCode: string;
  onClose: () => void;
}

export default function QRCodeModal({
  shortUrl,
  shortCode,
  onClose,
}: QRCodeModalProps) {
  const [qrImage, setQrImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const generateQRCode = async () => {
      try {
        setLoading(true);
        setError("");

        const image = await QRCode.toDataURL(shortUrl, {
          width: 600,
          margin: 2,
          errorCorrectionLevel: "H",
          color: {
            dark: "#171717",
            light: "#FFFFFF",
          },
        });

        if (active) {
          setQrImage(image);
        }
      } catch (err) {
        console.error("QR generation failed:", err);

        if (active) {
          setError("Unable to generate QR code. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void generateQRCode();

    return () => {
      active = false;
    };
  }, [shortUrl]);

  const handleDownload = () => {
    if (!qrImage) return;

    const link = document.createElement("a");
    link.href = qrImage;
    link.download = `qurio-${shortCode}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-modal-title"
        className="relative w-full max-w-md rounded-2xl border border-[var(--qurio-border)] bg-paper p-6 text-ink shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close QR code modal"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-lg text-[var(--qurio-muted)] transition hover:bg-sand hover:text-ink"
        >
          <X size={19} />
        </button>

        <div className="text-center">
          <h2
            id="qr-modal-title"
            className="font-display text-2xl font-semibold"
          >
            Your QR code
          </h2>

          <p className="mt-2 text-sm text-[var(--qurio-muted)]">
            Scan this code to open your shortened link.
          </p>
        </div>

        <div className="mt-7 flex min-h-[250px] items-center justify-center rounded-2xl border border-[var(--qurio-border)] bg-white p-5">
          {loading ? (
            <Loader2
              size={30}
              className="animate-spin text-stone-500"
            />
          ) : error ? (
            <p className="text-center text-sm text-red-500">
              {error}
            </p>
          ) : (
            <img
              src={qrImage}
              alt={`QR code for ${shortUrl}`}
              className="h-auto w-full max-w-[250px]"
            />
          )}
        </div>

        <p className="mt-5 break-all text-center text-sm font-medium">
          {shortUrl}
        </p>

        <button
          onClick={handleDownload}
          disabled={loading || !!error || !qrImage}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3.5 text-sm font-semibold text-ivory transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={17} />
          Download QR code
        </button>
      </div>
    </div>
  );
}
