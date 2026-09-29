"use client"

import { useEffect } from "react"

export function ShareBar({ title }: { title: string }) {
  useEffect(() => {
    if (document.querySelector('script[src="https://platform-api.sharethis.com/js/sharethis.js"]')) return
    const script = document.createElement("script")
    script.src = "https://platform-api.sharethis.com/js/sharethis.js"
    script.defer = true
    document.head.appendChild(script)
  }, [])

  return <div className="w-full" aria-label={`Share ${title}`}>
    <div className="flex items-center gap-3 px-1 py-2 text-white">
      <strong className="text-lg font-semibold text-foreground">3k</strong>
      <span className="text-sm text-muted-foreground">Shares</span>
    </div>
    <div className="sharethis-share-buttons" data-type="inline-share-buttons" data-labels="cta" data-show_total="true" data-size="small">
      <span data-network="facebook" />
      <span data-network="twitter" />
      <span data-network="pinterest" />
      <span data-network="email" />
      <span data-network="sms" />
      <span data-network="sharethis" />
    </div>
  </div>
}
