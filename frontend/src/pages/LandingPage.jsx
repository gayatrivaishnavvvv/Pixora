import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import FaqList from "../components/landing/FaqList"
import HeroImageReveal from "../components/landing/HeroImageReveal"
import { buttonClasses } from "../components/ui/buttonClasses"
import Container from "../components/ui/Container"
import RevealOnScroll from "../components/ui/RevealOnScroll"

const steps = [
  {
    title: "Upload",
    text: "Drop in a JPG, JPEG, PNG, or WEBP image up to 10 MB, or browse to choose one.",
  },
  {
    title: "Remove the background",
    text: "Start processing when you’re ready, then preview the original and cutout.",
  },
  {
    title: "Compare and download",
    text: "Compare both versions, adjust the background if you like, and download your PNG.",
  },
]

const workspaceFeatures = [
  {
    title: "Compare before you download",
    text: "Use the before-and-after slider to check your original image against the transparent result.",
  },
  {
    title: "Choose a different background",
    text: "Keep it transparent, use a color or preset, or add your own background image in the editor.",
  },
  {
    title: "Come back to your work",
    text: "Processed images are saved in History, where you can preview, download, or continue editing.",
  },
]

const commonUses = [
  {
    title: "Product photos",
    text: "Separate an item from its surroundings before placing it on a cleaner background.",
  },
  {
    title: "Profile pictures",
    text: "Create a subject-focused portrait for a profile, presentation, or personal project.",
  },
  {
    title: "Creative projects",
    text: "Download a transparent PNG to use as a starting point in your own design.",
  },
]

export default function LandingPage() {
  return (
    <>
      <section className="border-b border-line">
        <Container className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-14 lg:py-20">
          <div className="text-center lg:text-left">
            <p className="motion-enter text-xs font-semibold tracking-wide text-accent">
              AI BACKGROUND REMOVAL
            </p>
            <h1 className="motion-enter motion-delay-1 mt-4 text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
              Remove image backgrounds.
              <span className="mt-1 block text-[#b7a5ff]">Keep what matters.</span>
            </h1>
            <p className="motion-enter motion-delay-2 mx-auto mt-4 max-w-xl text-base leading-7 text-muted lg:mx-0">
              Make a transparent PNG, compare, edit, and download.
            </p>
            <div className="motion-enter motion-delay-3 mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link to="/workspace" className={buttonClasses("primary")}>
                Open workspace
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a href="#how-it-works" className={buttonClasses("secondary")}>
                How it works
              </a>
            </div>
            <p className="motion-enter motion-delay-4 mt-4 text-xs text-muted">
              Try 2 images as a guest.
            </p>
          </div>

          <HeroImageReveal />
        </Container>
      </section>

      <section aria-label="Workspace details" className="border-b border-line py-6">
        <Container>
          <dl className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <dt className="text-xs font-medium text-muted">Image formats</dt>
              <dd className="mt-1 text-sm text-ink">JPG, JPEG, PNG, WEBP</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">Maximum file size</dt>
              <dd className="mt-1 text-sm text-ink">10 MB per image</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">Try it as a guest</dt>
              <dd className="mt-1 text-sm text-ink">2 images before sign-in</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">Download</dt>
              <dd className="mt-1 text-sm text-ink">Transparent PNG</dd>
            </div>
          </dl>
        </Container>
      </section>

      <section id="how-it-works" className="border-y border-line bg-surface/75 py-12 sm:py-16">
        <Container>
          <h2 className="text-center text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Three simple steps
          </h2>
          <ol className="mt-8 grid gap-3 md:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="rounded-xl border border-line bg-canvas p-5"
              >
                <p className="text-xs font-semibold tracking-widest text-accent">
                  0{index + 1}
                </p>
                <h3 className="mt-3 font-medium text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-accent">
              AFTER THE BACKGROUND IS REMOVED
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Keep working with your cutout
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Your transparent result is just the beginning. Review it, customize
              the background, and return to it later.
            </p>
          </div>
          <ul className="mt-7 grid gap-3 md:grid-cols-3">
            {workspaceFeatures.map((feature) => (
              <RevealOnScroll
                as="li"
                key={feature.title}
                className="rounded-xl border border-line bg-surface p-5"
              >
                <h3 className="font-medium text-ink">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{feature.text}</p>
              </RevealOnScroll>
            ))}
          </ul>
        </Container>
      </section>

      <section className="border-y border-line bg-surface/75 py-12 sm:py-16">
        <Container>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-accent">
              MADE FOR EVERYDAY IMAGE TASKS
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              What will you make?
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Start with a photo, then use the cutout wherever your project needs it.
            </p>
          </div>
          <ul className="mt-7 grid gap-3 md:grid-cols-3">
            {commonUses.map((use) => (
              <RevealOnScroll
                as="li"
                key={use.title}
                className="rounded-xl border border-line bg-canvas p-5"
              >
                <h3 className="font-medium text-ink">{use.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{use.text}</p>
              </RevealOnScroll>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              Ready to try it with your image?
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Upload a photo and create a cutout in Workspace.
            </p>
          </div>
          <Link to="/workspace" className={buttonClasses("primary")}>
            Open workspace
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </Container>
      </section>

      <section id="faq" className="py-12 sm:py-16">
        <Container className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Before you get started
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              A few details about uploads, editing, and saved images.
            </p>
          </div>
          <FaqList />
        </Container>
      </section>
    </>
  )
}
