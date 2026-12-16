export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-extrabold tracking-[-0.03em] text-ink ${className}`}>
      Aktie<span className="text-accent">Koll</span>
    </span>
  );
}
