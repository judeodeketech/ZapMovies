import { useEffect, useState } from "react";

export function Countdown({ target }: { target: string }) {
  const [diff, setDiff] = useState(() => new Date(target).getTime() - Date.now());

  useEffect(() => {
    const id = setInterval(() => setDiff(new Date(target).getTime() - Date.now()), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (diff <= 0) return <span className="text-sm text-primary font-semibold">Out Now</span>;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  const Box = ({ v, l }: { v: number; l: string }) => (
    <div className="flex flex-col items-center min-w-[52px] rounded-lg bg-background/60 backdrop-blur border border-border px-2 py-1.5">
      <span className="text-lg font-black tabular-nums leading-none">{String(v).padStart(2, "0")}</span>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{l}</span>
    </div>
  );

  return (
    <div className="flex gap-1.5">
      <Box v={days} l="Days" />
      <Box v={hours} l="Hrs" />
      <Box v={mins} l="Min" />
      <Box v={secs} l="Sec" />
    </div>
  );
}
