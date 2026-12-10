export function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden md:block">
      <div className="absolute inset-y-0 left-2 w-px md:left-4 bg-border" />
      <div className="absolute inset-y-0 right-2 w-px md:right-4 bg-border" />
    </div>
  )
}
