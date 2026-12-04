import React from "react";

const AlphaIndex = ({ letters, onJump, active }) => {
  return (
    <nav
      className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col gap-1 rounded-2xl border border-slate-200 bg-white/70 p-2 shadow backdrop-blur xl:flex"
      aria-label="Índice alfabético destinos"
    >
      {letters.map((l) => (
        <button
          key={l}
          onClick={() => onJump?.(l)}
          className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition ${active === l ? "bg-blue-600 text-white shadow" : "text-slate-500 hover:bg-blue-50 hover:text-blue-700"}`}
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
