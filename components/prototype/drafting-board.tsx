"use client"

import {
  createContext, useCallback, useContext, useRef, useState,
  type PointerEvent, type ReactNode,
} from "react"

type Offset = { x: number; y: number; z: number }
const origin: Offset = { x: 0, y: 0, z: 0 }
const grid = 20
const snap = (value: number) => Math.round(value / grid) * grid

interface Board {
  offsets: Record<string, Offset>
  move: (id: string, x: number, y: number, z: number) => void
  raise: () => number
  reset: () => void
  movedCount: number
}
const BoardContext = createContext<Board | null>(null)

export function useDraftingBoard() {
  const board = useContext(BoardContext)
  if (!board) throw new Error("A drafting panel needs a DraftingBoard.")
  return board
}

export function DraftingBoard({ children }: { children: ReactNode }) {
  const [offsets, setOffsets] = useState<Record<string, Offset>>({})
  const top = useRef(1)
  const raise = useCallback(() => ++top.current, [])
  const move = useCallback((id: string, x: number, y: number, z: number) => {
    setOffsets(prev => ({ ...prev, [id]: { x, y, z } }))
  }, [])
  const reset = useCallback(() => {
    setOffsets({})
    top.current = 1
  }, [])
  const movedCount = Object.values(offsets).filter(({ x, y }) => x || y).length
  return (
    <BoardContext.Provider value={{ offsets, move, raise, reset, movedCount }}>
      {children}
      {movedCount > 0 && <button className="sheet-reset sheet-action" onClick={reset}>Reset sheet ↺</button>}
    </BoardContext.Provider>
  )
}

export function DraftingPanel({
  id, label, children, className = "", control,
}: { id: string; label: string; children: ReactNode; className?: string; control?: ReactNode }) {
  const { offsets, move, raise } = useDraftingBoard()
  const offset = offsets[id] ?? origin
  const panel = useRef<HTMLDivElement>(null)
  const drag = useRef<{ dx: number; dy: number; left: number; top: number; width: number; z: number; pointer: number } | null>(null)
  const [moving, setMoving] = useState(false)
  const gripDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!panel.current || !e.isPrimary || e.button !== 0 || !window.matchMedia("(min-width: 768px) and (pointer: fine)").matches) return
    const rect = panel.current.getBoundingClientRect()
    const z = raise()
    drag.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top, left: rect.left - offset.x,
      top: rect.top + window.scrollY - offset.y, width: rect.width, z, pointer: e.pointerId }
    e.currentTarget.setPointerCapture(e.pointerId)
    e.preventDefault()
    move(id, offset.x, offset.y, z)
    setMoving(true)
  }
  const gripMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || e.pointerId !== d.pointer) return
    const x = Math.max(0, Math.min(snap(e.clientX - d.dx), document.documentElement.clientWidth - d.width))
    const y = Math.max(0, snap(e.clientY + window.scrollY - d.dy))
    move(id, Math.round(x - d.left), Math.round(y - d.top), d.z)
  }
  const end = () => { drag.current = null; setMoving(false) }
  return (
    <div ref={panel} className={`editable-panel ${className}`} data-panel={id} data-dragging={moving}
      data-moved={Boolean(offset.x || offset.y)}
      style={{ transform: `translate3d(${offset.x}px,${offset.y}px,0)`, zIndex: offset.z }}>
      <div className="panel-bar">
        <div className="editable-grip" onPointerDown={gripDown} onPointerMove={gripMove}
          onPointerUp={end} onLostPointerCapture={end} onPointerCancel={end}>
          <i className="grip-mark" aria-hidden="true" />
          <span>{label}</span>
        </div>
        {control}
      </div>
      {children}
    </div>
  )
}
