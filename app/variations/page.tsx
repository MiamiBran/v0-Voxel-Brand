import type { Metadata } from "next"
import { Sandbox } from "./sandbox"
import "./variations.css"

export const metadata: Metadata = {
  title: "Brand variations — Bartlett Builds",
  description: "Three interactive studies in drafting, elevation and magnetic grids.",
  robots: { index: false, follow: false },
}

export default function VariationsPage() {
  return <Sandbox />
}
