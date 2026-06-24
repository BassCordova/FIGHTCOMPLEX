/**
 * Logo en texto "FIGHTCOMPLEX" con el acento en una letra.
 * Slot pensado para reemplazar por un logo de imagen más adelante.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`font-display text-stencil font-600 select-none ${className}`}>
      <span className="text-bone">FIGHT</span>
      <span className="text-heat">C</span>
      <span className="text-bone">OMPLEX</span>
    </div>
  );
}
