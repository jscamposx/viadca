const AlphaIndex = ({
  letters,
  onJump,
  active,
}: {
  letters: string[];
  onJump?: (letra: string) => void;
  active?: string | null;
}) => {
  return (
    <nav
      className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col gap-1 rounded-card border border-border-subtle bg-card p-2 shadow backdrop-blur xl:flex"
      aria-label="Índice alfabético destinos"
    >
      {letters.map((l) => (
        <button
          key={l}
          onClick={() => onJump?.(l)}
          className={`flex h-8 w-8 items-center justify-center rounded-control text-xs font-semibold transition ${active === l ? "bg-accent-bg text-white shadow" : "text-muted hover:bg-accent/10 hover:text-accent"}`}
          aria-current={active === l ? "true" : "false"}
          type="button"
        >
          {l}
        </button>
      ))}
    </nav>
  );
};

export default AlphaIndex;
