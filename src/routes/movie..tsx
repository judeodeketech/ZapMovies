
function FAQ({ q, a }: { q: string; a: string }) {
  return (
    <div className="p-5">
      <dt className="font-semibold">{q}</dt>
      <dd className="mt-1 text-sm text-muted-foreground">{a}</dd>
    </div>
  );
}
