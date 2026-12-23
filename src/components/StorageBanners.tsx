import { CANONICAL_ORIGIN, describeOriginMismatch } from "../lib/origin";
import { useAppState } from "../store/app-store";

const bannerClass = "border-b px-4 py-3 text-sm";
const bannerStyle = {
  background: "var(--bg-elev)",
  borderColor: "var(--line)",
  borderLeft: "4px solid var(--amber)",
} as const;

export function StorageBanners({ href }: { href?: string }) {
  const { storageNotice } = useAppState();
  const current = href ?? (typeof window === "undefined" ? `${CANONICAL_ORIGIN}/` : window.location.href);
  const originMessage = describeOriginMismatch(current);
  if (!originMessage && !storageNotice) return null;

  return (
    <div>
      {originMessage ? (
        <div role="status" data-testid="origin-warning" className={bannerClass} style={bannerStyle}>
          <p>{originMessage}</p>
          <a className="mt-1 inline-flex min-h-11 items-center underline" href={CANONICAL_ORIGIN}>
            Open {CANONICAL_ORIGIN}
          </a>
        </div>
      ) : null}
      {storageNotice ? (
        <p role="status" data-testid="storage-notice" className={bannerClass} style={bannerStyle}>
          {storageNotice}
        </p>
      ) : null}
    </div>
  );
}
