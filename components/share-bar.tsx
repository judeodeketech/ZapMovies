"use client"

function RedditMark() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current"><circle cx="12" cy="13" r="8" /><path fill="currentColor" d="M16.8 8.7a2 2 0 1 0-1.7-3.1l-2.1-.5-.8 3.1a6 6 0 0 0-4.3 1.7 2 2 0 1 0-1.2 3.6 5.7 5.7 0 0 0 1.8 3.1A5.9 5.9 0 0 0 12 18.3c3 0 5.5-1.8 6.1-4.3a2 2 0 0 0-1.3-3.6 6 6 0 0 0-1.6-1.7l.5-1.8c.4 1 1.8 1.2 2.3.8Z" /><circle cx="9" cy="12" r="1" fill="white" /><circle cx="15" cy="12" r="1" fill="white" /><path d="M9.5 15c1.3.9 3.7.9 5 0" fill="none" stroke="white" strokeLinecap="round" /></svg>
}

function WhatsAppMark() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2"><circle cx="12" cy="12" r="8.5" /><path d="m8.5 18 1-2.4A6.5 6.5 0 1 1 18 14l-2.2 1.2c-2.8.2-5.8-2.5-6.1-5.2l1.1-1.3 1.4 2.2-.8 1c.4.9 1.2 1.7 2.1 2.1l1-.8 2.2 1.4" /></svg>
}

const networks = [
  { name: "Facebook", count: "522", mark: "f", className: "bg-[#4267b2]", href: "https://www.facebook.com/sharer/sharer.php?u=" },
  { name: "X", count: "333", mark: "𝕏", className: "bg-black", href: "https://twitter.com/intent/tweet?url=" },
  { name: "Reddit", count: "203", mark: RedditMark, className: "bg-[#ff4500]", href: "https://www.reddit.com/submit?url=" },
  { name: "WhatsApp", count: "159", mark: WhatsAppMark, className: "bg-[#20d366]", href: "https://wa.me/?text=" },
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
      {networks.map(({ name, count, mark: Mark, className, href }) => <button key={name} type="button" onClick={() => share(href)} aria-label={`Share ${title} on ${name}`} className={`flex h-12 min-w-0 items-center justify-center gap-5 rounded-md px-3 text-sm font-semibold transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${className}`}>
        {typeof Mark === "function" ? <Mark /> : <span className="text-xl font-semibold leading-none">{Mark}</span>}
        {count && <span>{count}</span>}
      </button>)}
    </div>
  </div>
}
