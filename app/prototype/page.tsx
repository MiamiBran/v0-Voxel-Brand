import type { Metadata } from "next"
import { BeaucoupVoxelPrototype } from "@/components/prototype/beaucoup-voxel-prototype"

export const metadata: Metadata = {
  title: "Bartlett Builds — Drafting Sheet",
  description: "Explore Brandon Bartlett’s field methods and working systems in plan, field and system views.",
  robots: { index: false, follow: false },
}

export default function PrototypePage() {
  return <BeaucoupVoxelPrototype />
}
