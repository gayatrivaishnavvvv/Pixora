import {
  ArrowDownToLine,
  ArrowRight,
  ImageIcon,
  LoaderCircle,
  ScanLine,
} from "lucide-react"
import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import { buttonClasses } from "../ui/buttonClasses"
import useComparisonReveal, {
  COMPARISON_REVEAL_DURATION_MS,
} from "../../hooks/useComparisonReveal"

export default function BeforeAfterPreview({
  preview,
  processedUrl,
  canOpenEditor,
  isRemoving,
  historyId,
}) {
  const [comparison, setComparison] = useState(0)
  const [loadedProcessedUrl, setLoadedProcessedUrl] = useState("")
  const { isRevealing, revealToEnd, stopReveal } = useComparisonReveal()
  const hasManuallyCompared = useRef(false)

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <article className="min-w-0 overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-sm font-medium text-ink">Original image</h2>
            <p className="mt-1 truncate text-xs text-muted" title={preview.file.name}>
              {preview.file.name}
            </p>
          </div>
          <span className="shrink-0 rounded-md border border-line bg-canvas px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-muted">
            Original
          </span>
        </div>
        <div className="flex min-h-72 items-center justify-center bg-[#101116] p-4 sm:min-h-104">
          <img
            src={preview.url}
            alt={`Local preview of ${preview.file.name}`}
            className="max-h-100 max-w-full rounded-md object-contain"
          />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-4 py-3 text-xs text-muted">
          <span>{preview.width} × {preview.height} px</span>
          <span>{formatBytes(preview.file.size)}</span>
        </div>
      </article>

      <article className="min-w-0 overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div>
            <h2 className="text-sm font-medium text-ink">
              Background-removed result
            </h2>
            <p className="mt-1 text-xs text-muted">
              {processedUrl
                ? "Transparent cutout ready to edit"
                : "Transparent PNG preview"}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-md border px-2 py-1 text-[10px] font-medium uppercase tracking-wide ${
              processedUrl
                ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
                : "border-amber-400/20 bg-amber-400/10 text-amber-200"
            }`}
          >
            {processedUrl ? "Ready" : isRemoving ? "Processing" : "Not processed"}
          </span>
        </div>
        {processedUrl ? (
          <>
            <div className="checkerboard flex min-h-72 items-center justify-center p-4 sm:min-h-104">
              <img
                src={processedUrl}
                alt={`Transparent background-removed result for ${preview.file.name}`}
                className={`max-h-100 max-w-full object-contain transition-opacity duration-200 ease-out ${
                  loadedProcessedUrl === processedUrl
                    ? "opacity-100"
                    : "opacity-0"
                }`}
                onLoad={() => setLoadedProcessedUrl(processedUrl)}
                onError={() => setLoadedProcessedUrl(processedUrl)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3">
              <span className="flex items-center gap-2 text-xs text-muted">
                <ImageIcon size={14} aria-hidden="true" />
                Transparent PNG · saved in history
              </span>
              <div className="ml-auto flex flex-wrap gap-2">
                <a
                  href={processedUrl}
                  download={getCutoutFilename(preview.file.name)}
                  className={buttonClasses("secondary", "px-3 py-2 text-xs")}
                >
                  <ArrowDownToLine size={14} aria-hidden="true" />
                  Download PNG
                </a>
                {canOpenEditor ? (
                  <Link
                    to="/editor"
                    state={{ historyId }}
                    className={buttonClasses("primary", "px-3 py-2 text-xs")}
                  >
                    Edit image
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="self-center text-xs text-muted">
                    Editing unavailable in this browser
                  </span>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="checkerboard flex min-h-72 items-center justify-center p-4 sm:min-h-104">
              <div className="max-w-xs rounded-xl border border-line bg-canvas/90 p-6 text-center shadow-xl backdrop-blur-sm">
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface text-accent">
                  {isRemoving ? (
                    <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <ScanLine size={20} aria-hidden="true" />
                  )}
                </span>
                <h3 className="mt-4 text-sm font-medium text-ink">
                  {isRemoving ? "Removing the background…" : "Your cutout will appear here"}
                </h3>
                <p className="mt-2 text-xs leading-5 text-muted">
                  {isRemoving
                    ? "Your transparent PNG is being prepared."
                    : "Upload the original, then choose Remove background to create a transparent PNG."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 border-t border-line px-4 py-3 text-xs text-muted">
              <ImageIcon size={14} aria-hidden="true" />
              {isRemoving ? "Processing original image…" : "No processed image has been created"}
            </div>
          </>
        )}
      </article>
      {processedUrl ? (
        <section className="min-w-0 rounded-xl border border-line bg-surface p-4 lg:col-span-2 sm:p-5">
          <div className="mb-4">
            <h2 className="text-sm font-medium text-ink">Before and after</h2>
            <p className="mt-1 text-xs text-muted">
              Move the slider to compare the original with the transparent cutout.
            </p>
          </div>
          <div className="checkerboard relative mx-auto aspect-[4/3] max-h-[60vh] overflow-hidden rounded-lg border border-line">
            <img
              src={processedUrl}
              alt={`Background removed ${preview.file.name}`}
              className="absolute inset-0 h-full w-full object-contain"
              onLoad={() => {
                if (!hasManuallyCompared.current) revealToEnd(setComparison)
              }}
              style={{
                clipPath: `inset(0 ${100 - comparison}% 0 0)`,
                transition: isRevealing
                  ? `clip-path ${COMPARISON_REVEAL_DURATION_MS}ms linear`
                  : undefined,
              }}
            />
            <img
              src={preview.url}
              alt={`Original ${preview.file.name}`}
              className="absolute inset-0 h-full w-full object-contain"
              style={{
                clipPath: `inset(0 0 0 ${comparison}%)`,
                transition: isRevealing
                  ? `clip-path ${COMPARISON_REVEAL_DURATION_MS}ms linear`
                  : undefined,
              }}
            />
            <span className="absolute left-3 top-3 rounded bg-canvas/85 px-2.5 py-1.5 text-xs text-ink">
              Transparent cutout
            </span>
            <span className="absolute right-3 top-3 rounded bg-canvas/85 px-2.5 py-1.5 text-xs text-ink">
              Original
            </span>
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-white"
              style={{
                left: `${comparison}%`,
                transition: isRevealing
                  ? `left ${COMPARISON_REVEAL_DURATION_MS}ms linear`
                  : undefined,
              }}
              aria-hidden="true"
            />
          </div>
          <label className="mt-4 flex items-center gap-3 text-xs text-muted">
            Compare original and cutout
            <input
              type="range"
              min="0"
              max="100"
              value={comparison}
              onChange={(event) => {
                hasManuallyCompared.current = true
                stopReveal()
                setComparison(Number(event.target.value))
              }}
              className="w-full accent-accent"
              aria-label="Before and after comparison"
              aria-valuetext={`${comparison}% of the cutout revealed`}
            />
          </label>
        </section>
      ) : null}
    </div>
  )
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getCutoutFilename(filename) {
  const baseName = filename.replace(/\.[^.]+$/, "") || "pixora-image"
  return `${baseName}-cutout.png`
}
