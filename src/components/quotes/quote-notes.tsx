// 비고. 줄바꿈을 그대로 보여 주고, 값이 없으면 영역 자체를 그리지 않는다.
export function QuoteNotes({ notes }: { notes: string | null }) {
  if (!notes) return null

  return (
    <section
      aria-labelledby="quote-notes-title"
      className="break-inside-avoid space-y-2"
    >
      <h2 id="quote-notes-title" className="text-sm font-semibold">
        비고
      </h2>
      <p className="text-muted-foreground text-sm break-words whitespace-pre-line">
        {notes}
      </p>
    </section>
  )
}
