import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { Mail, MessageCircle, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact ZapMovies — Get in Touch" },
      { name: "description", content: "Reach the ZapMovies team for press, partnerships, tips and general inquiries." },
      { property: "og:title", content: "Contact ZapMovies" },
      { property: "og:description", content: "Get in touch with the ZapMovies team." },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: () => (
    <SiteLayout>
      <div className="container-page py-16 max-w-5xl">
        <h1 className="text-4xl md:text-6xl font-black tracking-tight">Get in <span className="text-primary">Touch</span></h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-xl">Press, partnerships, tips or feedback — we'd love to hear from you.</p>

        <div className="mt-12 grid md:grid-cols-[1fr_2fr] gap-10">
          <div className="space-y-5">
            {[
              { icon: Mail, title: "Email", value: "hello@zapmovies.com" },
              { icon: MessageCircle, title: "Press", value: "press@zapmovies.com" },
              { icon: MapPin, title: "Address", value: "Los Angeles, CA" },
            ].map((c) => (
              <div key={c.title} className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 grid place-items-center rounded-lg bg-primary/15 text-primary"><c.icon className="h-5 w-5" /></div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">{c.title}</div>
                  <div className="font-semibold">{c.value}</div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); toast.success("Message sent! We'll reply soon."); (e.currentTarget as HTMLFormElement).reset(); }}
            className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-4"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Name</label>
                <Input required className="mt-1.5" placeholder="Your name" />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input required type="email" className="mt-1.5" placeholder="you@email.com" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Subject</label>
              <Input required className="mt-1.5" placeholder="What's this about?" />
            </div>
            <div>
              <label className="text-sm font-medium">Message</label>
              <Textarea required rows={6} className="mt-1.5" placeholder="Tell us more..." />
            </div>
            <Button type="submit" size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[var(--shadow-glow)]">
              Send Message
            </Button>
          </form>
        </div>
      </div>
    </SiteLayout>
  ),
});
