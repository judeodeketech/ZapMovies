"use client"

import { useEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { X } from "lucide-react"

type AdSlotProps = { size: "sticky" | "banner" | "compact"; adKey?: string }

export function AdSlot({ size, adKey }: AdSlotProps) {
  const [visible, setVisible] = useState(true)
  const frameRef = useRef<HTMLDivElement>(null)
  const key = adKey
  const source = key ? `https://avouchlawsrethink.com/${encodeURIComponent(key)}/invoke.js` : undefined
  const width = size === "sticky" || size === "compact" ? 320 : 468
  const height = size === "sticky" || size === "compact" ? 50 : 60

  useEffect(() => {
    if (!visible || !source || !frameRef.current) return
    const config = document.createElement("script")
    config.text = `window.atOptions = ${JSON.stringify({ key, format: "iframe", height, width, params: {} })};`
    const script = document.createElement("script")
    script.src = source
    script.async = false
    frameRef.current.replaceChildren(config, script)
    return () => frameRef.current?.replaceChildren()
  }, [source, visible])

  if (!visible) return null
  return (
    <aside className={size === "sticky" ? "fixed inset-x-0 bottom-3 z-50 flex justify-center px-3" : "flex justify-center py-4 px-4"} aria-label="Advertisement">
      <div className="relative w-[min(calc(100vw-24px),_var(--ad-width))] max-w-full rounded-md border border-border bg-card/95 p-1 shadow-2xl backdrop-blur" style={{ "--ad-width": `${width}px` } as CSSProperties}>
        <button onClick={() => setVisible(false)} aria-label="Close advertisement" className="absolute -right-2 -top-2 z-10 grid size-6 place-items-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"><X className="size-3.5" /></button>
        <div ref={frameRef} className="grid w-full max-w-full place-items-center overflow-hidden text-[10px] text-muted-foreground" style={{ width: "100%", height }}>
          Advertisement
        </div>
      </div>
    </aside>
  )
}
