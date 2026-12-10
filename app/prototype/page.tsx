import type { Metadata } from "next"
import { BeaucoupVoxelPrototype } from "@/components/prototype/beaucoup-voxel-prototype"
import "./prototype.css"

export const metadata: Metadata = {
  title: "Drafting Stack Prototype — Brandon Bartlett",
  description: "Interactive prototype combining five Beaucoup-informed architectural design variations.",
  robots: { index: false, follow: false },
}

export default function PrototypePage() {
  return <BeaucoupVoxelPrototype />
}
