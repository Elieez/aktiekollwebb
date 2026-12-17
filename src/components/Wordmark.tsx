/** The AktieKoll wordmark: set in the headline serif, one colour, like a masthead. */
export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-semibold tracking-[-0.01em] text-ink ${className}`}>
      AktieKoll
    </span>
  );
}
