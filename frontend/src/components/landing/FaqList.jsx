import { ChevronDown } from "lucide-react"
import { useState } from "react"

const items = [
  {
    question: "Which files can I use?",
    answer: "JPG, JPEG, PNG, and WEBP images up to 10 MB.",
  },
  {
    question: "Does processing start as soon as I upload?",
    answer:
      "No. Choose Remove background in Workspace when you're ready to start processing.",
  },
  {
    question: "How many images can I process as a guest?",
    answer: "Two images per guest session. Sign in to process more.",
  },
  {
    question: "Can I change the background after removal?",
    answer:
      "Yes. Keep the result transparent, choose a color or preset, or add your own background image in the editor.",
  },
  {
    question: "What can I do with an image in History?",
    answer:
      "Preview the original and cutout, download the result, continue editing, or delete the entry.",
  },
  {
    question: "How long is my history kept?",
    answer: "Guest history expires after 30 days. Account history stays until deleted.",
  },
  {
    question: "Which formats can I download?",
    answer:
      "The background-removal result is a transparent PNG. The editor can also export JPG and WebP.",
  },
]

export default function FaqList() {
  const [open, setOpen] = useState(0)

  return (
    <div className="border-y border-line">
      {items.map((item, index) => {
        const isOpen = open === index
        const panelId = `faq-panel-${index}`
        return (
          <div key={item.question} className="border-b border-line last:border-b-0">
            <button
              type="button"
              className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? -1 : index)}
            >
              <span className="font-medium text-ink">{item.question}</span>
              <ChevronDown
                size={18}
                className={`shrink-0 text-muted transition-transform duration-200 ease-out ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            <div
              id={panelId}
              aria-hidden={!isOpen}
              className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="max-w-3xl pb-5 text-sm leading-6 text-muted">
                {item.answer}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
