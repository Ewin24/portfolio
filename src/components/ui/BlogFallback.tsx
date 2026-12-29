/** Placeholder that reserves roughly the blog header height, so the
 *  surrounding layout does not jump when the chunk resolves. On the page it
 *  carries id="blog" so the header anchor resolves before the chunk lands. */
export function BlogFallback({ minHeight, id }: { minHeight: string; id?: string }) {
  return (
    <div
      id={id}
      className="py-20 px-6 max-w-7xl mx-auto"
      style={{ minHeight }}
      aria-busy="true"
    >
      <div className="border-t-4 border-rule mb-1" />
      <div className="border-t border-rule mb-4" />
      <div className="h-10 w-64 bg-paper-dark" />
      <div className="border-t-4 border-rule mt-4" />
    </div>
  )
}
