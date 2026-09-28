"use client"

const networks = [
  { name: "Facebook", count: "522", image: "/social/facebook.png", mark: "", className: "bg-[#4267b2]", href: "https://www.facebook.com/sharer/sharer.php?u=" },
  { name: "X", count: "333", mark: "𝕏", className: "bg-black", href: "https://twitter.com/intent/tweet?url=" },
  { name: "Reddit", count: "203", image: "/social/reddit.png", mark: "", className: "bg-[#ff4500]", href: "https://www.reddit.com/submit?url=" },
  { name: "WhatsApp", count: "159", image: "/social/whatsapp.png", mark: "", className: "bg-[#20d366]", href: "https://wa.me/?text=" },
  { name: "Messenger", count: "153", mark: "●", className: "bg-[#448aff]", href: "https://www.facebook.com/dialog/send?link=" },
  { name: "Telegram", count: "", mark: "➤", className: "bg-[#129bd0]", href: "https://t.me/share/url?url=" },
]

export function ShareBar({ title }: { title: string }) {
  function share(href: string) {
    const url = encodeURIComponent(window.location.href)
    window.open(`${href}${url}`, "_blank", "noopener,noreferrer,width=640,height=520")
  }

  return <div className="flex w-full items-center gap-3 overflow-hidden rounded-sm bg-[#0e0e12] px-3 py-2 text-white" aria-label={`Share ${title}`}>
    <div className="hidden shrink-0 text-center leading-none sm:block"><strong className="block text-2xl font-normal text-zinc-500">1.8k</strong><span className="text-xs text-zinc-500">Shares</span></div>
    <div className="grid min-w-0 flex-1 grid-cols-3 gap-2 sm:grid-cols-6">
      {networks.map(({ name, count, image, mark: Mark, className, href }) => <button key={name} type="button" onClick={() => share(href)} aria-label={`Share ${title} on ${name}`} className={`flex h-12 min-w-0 items-center justify-center gap-5 rounded-md px-3 text-sm font-semibold transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${className}`}>
        {image ? <img src={image} alt="" className="size-6 rounded-full object-cover" /> : typeof Mark === "function" ? <Mark /> : <span className="text-xl font-semibold leading-none">{Mark}</span>}
        {count && <span>{count}</span>}
      </button>)}
    </div>
  </div>
}
