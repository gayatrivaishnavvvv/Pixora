import { LogOut, Menu, X } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import useAuth from "../../contexts/useAuth"
import { buttonClasses } from "../ui/buttonClasses"
import Container from "../ui/Container"
import Logo from "./Logo"

function isActive(pathname, to) {
  return to === "/" ? pathname === "/" : pathname === to
}

function NavLinks({ pathname, user, onNavigate, className }) {
  const links = [
    { label: "Home", to: "/" },
    { label: "Workspace", to: "/workspace" },
    { label: "History", to: "/history" },
    { label: user ? "Profile" : "Sign in", to: user ? "/profile" : "/login" },
  ]

  return (
    <nav className={className} aria-label="Primary">
      {links.map((link) => {
        const active = isActive(pathname, link.to)
        const primary = link.to === "/workspace"
        return (
          <Link
            key={link.to}
            to={link.to}
            onClick={onNavigate}
            className={
              primary
                ? buttonClasses("primary", "px-3 py-2 text-sm")
                : `nav-link text-sm font-medium ${
                    active ? "text-ink" : "text-muted hover:text-ink"
                  }`
            }
            aria-current={active ? "page" : undefined}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}

export default function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [menu, setMenu] = useState({ pathname, open: false })
  const [logoutError, setLogoutError] = useState("")
  const [isSigningOut, setIsSigningOut] = useState(false)
  const menuButtonRef = useRef(null)
  const isMenuOpen = menu.pathname === pathname && menu.open

  const closeMenu = useCallback(() => {
    setMenu({ pathname, open: false })
    menuButtonRef.current?.focus()
  }, [pathname])

  useEffect(() => {
    if (!isMenuOpen) return

    function handleEscape(event) {
      if (event.key === "Escape") closeMenu()
    }

    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [closeMenu, isMenuOpen])

  async function handleSignOut() {
    setLogoutError("")
    setIsSigningOut(true)
    try {
      await signOut()
      closeMenu()
      navigate("/")
    } catch {
      setLogoutError("Sign out could not be completed. Please try again.")
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas">
      <Container className="flex min-h-16 items-center justify-between gap-4">
        <Logo />
        <NavLinks
          pathname={pathname}
          user={user}
          className="hidden items-center gap-6 md:flex"
        />
        {user ? (
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className={buttonClasses(
              "secondary",
              "hidden px-3 py-2 disabled:opacity-50 md:inline-flex",
            )}
          >
            <LogOut size={15} aria-hidden="true" />
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        ) : null}
        <button
          ref={menuButtonRef}
          type="button"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenu({ pathname, open: !isMenuOpen })}
        >
          {isMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </Container>
      <div
        id="mobile-nav"
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out md:hidden ${
          isMenuOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden border-t border-line">
          <Container className="flex flex-col items-start gap-4 py-4">
            <NavLinks
              pathname={pathname}
              user={user}
              onNavigate={closeMenu}
              className="flex flex-col items-start gap-4"
            />
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className={buttonClasses(
                  "secondary",
                  "px-3 py-2 disabled:opacity-50",
                )}
              >
                <LogOut size={15} aria-hidden="true" />
                {isSigningOut ? "Signing out…" : "Sign out"}
              </button>
            ) : null}
          </Container>
        </div>
      </div>
      {logoutError ? (
        <p
          role="alert"
          className="border-t border-rose-400/20 bg-rose-400/10 px-4 py-2 text-center text-xs text-rose-200"
        >
          {logoutError}
        </p>
      ) : null}
    </header>
  )
}
