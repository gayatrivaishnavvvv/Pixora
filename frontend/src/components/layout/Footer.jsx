import { Link } from "react-router-dom"
import Container from "../ui/Container"
import Logo from "./Logo"

const year = new Date().getFullYear()

const columns = [
  {
    title: "Product",
    links: [
      { label: "How it works", to: "/#how-it-works" },
      { label: "Workspace", to: "/workspace" },
    ],
  },
  {
    title: "Library",
    links: [{ label: "History", to: "/history" }],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <Logo />
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-sm font-medium text-ink">{column.title}</p>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted transition-colors hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-col gap-2 py-5 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} PIXORA</p>
        </Container>
      </div>
    </footer>
  )
}
