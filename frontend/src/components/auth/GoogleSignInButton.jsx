import { useEffect, useRef, useState } from "react"
import {
  clearGoogleSignInHandlers,
  renderGoogleSignInButton,
} from "../../services/googleIdentity"

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? ""

export default function GoogleSignInButton({
  onCredential,
  onError,
  disabled = false,
}) {
  const buttonRef = useRef(null)
  const requestInFlight = useRef(false)
  const callbacksRef = useRef({ onCredential, onError })
  const [loadError, setLoadError] = useState("")
  const [isLoading, setIsLoading] = useState(Boolean(GOOGLE_CLIENT_ID))

  useEffect(() => {
    callbacksRef.current = { onCredential, onError }
  }, [onCredential, onError])

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return
    const button = buttonRef.current
    if (!button) return
    const controller = new AbortController()
    const handlers = {
      onCredential: async (credential) => {
        if (requestInFlight.current) return
        requestInFlight.current = true
        try {
          await callbacksRef.current.onCredential(credential)
        } catch {
          callbacksRef.current.onError(
            "Google sign-in could not be completed. Try again.",
          )
        } finally {
          requestInFlight.current = false
        }
      },
      onError: (message) => callbacksRef.current.onError(message),
    }

    renderGoogleSignInButton(
      button,
      GOOGLE_CLIENT_ID,
      handlers,
      controller.signal,
    )
      .then(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setLoadError(
          "Google sign-in could not be loaded. Try again or use your email and password.",
        )
        setIsLoading(false)
      })

    return () => {
      controller.abort()
      clearGoogleSignInHandlers(handlers)
      button.replaceChildren()
    }
  }, [])

  if (!GOOGLE_CLIENT_ID) {
    return (
      <p role="status" className="text-center text-xs text-muted">
        Google sign-in is not configured for this deployment.
      </p>
    )
  }

  return (
    <div
      className={`flex min-h-10 flex-col items-center justify-center gap-2 ${disabled ? "pointer-events-none opacity-60" : ""}`}
      aria-disabled={disabled}
      inert={disabled}
    >
      {isLoading ? (
        <p role="status" className="text-xs text-muted">
          Loading Google sign-in…
        </p>
      ) : disabled ? (
        <p role="status" className="text-xs text-muted">
          Completing sign-in…
        </p>
      ) : null}
      <div ref={buttonRef} />
      {loadError ? (
        <p role="alert" className="motion-image-enter text-center text-sm text-rose-200">
          {loadError}
        </p>
      ) : null}
    </div>
  )
}
