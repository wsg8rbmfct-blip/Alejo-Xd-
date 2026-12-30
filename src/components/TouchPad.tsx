import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { TouchZone } from '../types/alian';

interface TouchPadProps {
  axisX: number;
  axisY: number;
  zone: TouchZone;
  globalEnabled: boolean;
}

export function TouchPad({ axisX, axisY, zone, globalEnabled }: TouchPadProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [rawDelta, setRawDelta] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [scaledDelta, setScaledDelta] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    // Respect touch zone preview visually
    const normalizedX = localX / rect.width;
    const inActiveZone =
      zone === 'all' || (zone === 'left' && normalizedX <= 0.5) || (zone === 'right' && normalizedX >= 0.5);

    startRef.current = { x: localX, y: localY };
    setActive(inActiveZone);
    setCursor({
      x: Math.max(4, Math.min(96, normalizedX * 100)),
      y: Math.max(4, Math.min(96, (localY / rect.height) * 100)),
    });
    setRawDelta({ x: 0, y: 0 });
    setScaledDelta({ x: 0, y: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startRef.current || !padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const dx = localX - startRef.current.x;
    const dy = startRef.current.y - localY;

    const effX = globalEnabled && active ? dx * axisX : dx;
    const effY = globalEnabled && active ? dy * axisY : dy;

    setRawDelta({ x: Math.round(dx), y: Math.round(dy) });
    setScaledDelta({ x: Math.round(effX), y: Math.round(effY) });

    const nextX = Math.max(4, Math.min(96, 50 + (effX / Math.max(1, rect.width)) * 46));
    const nextY = Math.max(4, Math.min(96, 50 - (effY / Math.max(1, rect.height)) * 46));
    setCursor({ x: nextX, y: nextY });
  };

  const handlePointerUp = () => {
    startRef.current = null;
    setActive(false);
  };

  const resetPad = () => {
    setCursor({ x: 50, y: 50 });
    setRawDelta({ x: 0, y: 0 });
    setScaledDelta({ x: 0, y: 0 });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Prueba de respuesta táctil</h3>
          <p className="text-xs text-zinc-400">
            Arrastra dentro del área para comparar el desplazamiento real frente al escalado X/Y.
          </p>
        </div>
        <button
          type="button"
          onClick={resetPad}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap shrink-0 min-h-[36px]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Centrar
        </button>
      </div>

      <div
        ref={padRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-56 w-full touch-none overflow-hidden rounded-xl border border-white/10 bg-[#050507] cursor-crosshair select-none"
      >
        {/* Active zone highlight */}
        {zone !== 'all' && (
          <div
            className={`pointer-events-none absolute inset-y-0 w-1/2 bg-[#E11D2E]/[0.07] ${
              zone === 'left' ? 'left-0 border-r border-[#E11D2E]/30' : 'right-0 border-l border-[#E11D2E]/30'
            }`}
          />
        )}

        {/* Fine coordinate grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Center axis lines */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-white/15" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/15" />

        {/* Scaled pointer marker */}
        <div
          className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#E11D2E] bg-white shadow-[0_0_16px_rgba(225,29,46,0.55)] transition-transform duration-75"
          style={{ left: `${cursor.x}%`, top: `${cursor.y}%` }}
        />

        {/* Zone caption */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 text-[11px] text-zinc-500">
          Zona activa: {zone === 'all' ? 'Toda la pantalla' : zone === 'left' ? 'Izquierda' : 'Derecha'}
          {!globalEnabled && ' · Escala desactivada'}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        <div className="rounded-lg border border-white/8 bg-black/50 px-3 py-2">
          <div className="text-zinc-500">Raw ΔX</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-200">{rawDelta.x} px</div>
        </div>
        <div className="rounded-lg border border-white/8 bg-black/50 px-3 py-2">
          <div className="text-zinc-500">Raw ΔY</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-200">{rawDelta.y} px</div>
        </div>
        <div className="rounded-lg border border-[#E11D2E]/25 bg-[#E11D2E]/[0.06] px-3 py-2">
          <div className="text-zinc-400">Escalado ΔX</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white">{scaledDelta.x} px</div>
        </div>
        <div className="rounded-lg border border-[#E11D2E]/25 bg-[#E11D2E]/[0.06] px-3 py-2">
          <div className="text-zinc-400">Escalado ΔY</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white">{scaledDelta.y} px</div>
        </div>
      </div>
    </div>
  );
}
