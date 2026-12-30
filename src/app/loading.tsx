export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-[#050507] flex flex-col items-center justify-center gap-4 text-[#F4F1EA]"
    >
      <div className="h-10 w-10 rounded-full border-2 border-[#D8920A]/25 border-t-[#F0A818] animate-spin" />
      <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#B7B3AA]">
        Loading...
      </p>
    </div>
  );
}
