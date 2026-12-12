import type { Metadata } from "next"
import { Journey } from "./journey"
import "../variations/variations.css"
import "./journey.css"

export const metadata: Metadata = {
  title: "Brandon Bartlett — Field Operations & Systems Builder",
  description: "See how Brandon Bartlett coordinates overhead work and flooring on a commercial kitchen remodel.",
  robots: { index: false, follow: false },
}

export default function JourneyPage() {
  return <Journey />
}
