import type { Metadata } from "next"
import { Journey } from "./journey"
import "../variations/variations.css"
import "./journey.css"
import "./portfolio.css"

export const metadata: Metadata = {
  title: "Brandon Bartlett — Commercial Superintendent & Systems Builder",
  description: "Commercial construction, operations leadership and product design. Explore field coordination, shift handoffs and a working software example.",
  robots: { index: false, follow: false },
}

export default function JourneyPage() {
  return <Journey />
}
