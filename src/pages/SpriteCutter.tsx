import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { detectGrid, type GridSettings } from "@/lib/spriteCutter/detect";
import { DEFAULT_ROWS, LABEL_BLOCK_ROWS_32, type RowDef } from "@/lib/spriteCutter/rows";
import { downloadBlob, exportSprites } from "@/lib/spriteCutter/export";
import { getPreset, savePreset } from "@/lib/spriteCutter/presets";
import {
  detectLabelBlocks,
  type LabelBlockSettings,
} from "@/lib/spriteCutter/labelBlocks";
import { exportLabelBlocks } from "@/lib/spriteCutter/exportLabelBlocks";

type Mode = "grid" | "blocks";

export default function SpriteCutter() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [mode, setMode] = useState<Mode>("grid");
  const [grid, setGrid] = useState<GridSettings | null>(null);
  const [layout, setLayout] = useState<LabelBlockSettings | null>(null);
  const [rows, setRows] = useState<RowDef[]>(DEFAULT_ROWS);
  const [character, setCharacter] = useState("character");
  const [faction, setFaction] = useState("");
  const [powerUp, setPowerUp] = useState<"Rage" | "Groove" | "Charge" | "Queso">(
    "Rage",
  );
  const [skipEmpty, setSkipEmpty] = useState(true);
  const [busy, setBusy] = useState(false);
  const overlayRef = useRef<HTMLCanvasElement>(null);

  const handleFile = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    const i = new Image();
    i.onload = () => {
      setImg(i);
      if (mode === "grid") {
        const saved = getPreset(i.naturalWidth, i.naturalHeight);
        const g = saved ?? detectGrid(i, 128);
        setGrid(g);
        setLayout(null);
      } else {
        const lb = detectLabelBlocks(i, 4, 8);
        setLayout(lb);
        setGrid(null);
        // Preload the 32-row preset if the detected count matches.
        if (lb.blocks.length === 32) setRows(LABEL_BLOCK_ROWS_32);
      }
      // Default character name = file stem
      setCharacter(file.name.replace(/\.[^.]+$/, "").toLowerCase());
      toast.success(mode === "grid" ? "Auto-detected grid" : "Detected label blocks");
      URL.revokeObjectURL(url);
    };
    i.onerror = () => toast.error("Could not load image");
    i.src = url;
  }, [mode]);

  // Render the overlay whenever img / grid / layout / mode changes.
  useEffect(() => {
    if (!img || !overlayRef.current) return;
    if (mode === "grid" && !grid) return;
    if (mode === "blocks" && !layout) return;

    const cv = overlayRef.current;
    const maxW = 900;
    const scale = Math.min(1, maxW / img.naturalWidth);
    cv.width = img.naturalWidth * scale;
    cv.height = img.naturalHeight * scale;
    const ctx = cv.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, 0, 0, cv.width, cv.height);

    if (mode === "grid" && grid) {
      const { startX, startY, cellW, cellH, spacingX, spacingY, cols, rows: nRows } = grid;
      ctx.strokeStyle = "hsl(330 95% 58%)";
      ctx.lineWidth = 1.5;
      for (let r = 0; r <= nRows; r++) {
        const y = (startY + r * (cellH + spacingY)) * scale;
        ctx.beginPath();
        ctx.moveTo(startX * scale, y);
        ctx.lineTo((startX + cols * (cellW + spacingX)) * scale, y);
        ctx.stroke();
      }
      for (let c = 0; c <= cols; c++) {
        const x = (startX + c * (cellW + spacingX)) * scale;
        ctx.beginPath();
        ctx.moveTo(x, startY * scale);
        ctx.lineTo(x, (startY + nRows * (cellH + spacingY)) * scale);
        ctx.stroke();
      }
      ctx.fillStyle = "hsl(52 100% 55%)";
      ctx.font = "bold 11px monospace";
      ctx.textBaseline = "top";
      for (let r = 0; r < Math.min(nRows, rows.length); r++) {
        const y = (startY + r * (cellH + spacingY)) * scale + 2;
        const x = (startX + 2) * scale;
        ctx.fillText(`${String(r + 1).padStart(2, "0")} ${rows[r]?.key ?? ""}`, x, y);
      }
    } else if (mode === "blocks" && layout) {
      // Block bounds (pink) + per-sprite tight boxes (yellow).
      ctx.lineWidth = 1.5;
      for (let i = 0; i < layout.blocks.length; i++) {
        const b = layout.blocks[i];
        ctx.strokeStyle = "hsl(330 95% 58%)";
        ctx.strokeRect(b.x * scale, b.y * scale, b.w * scale, b.h * scale);
        ctx.fillStyle = "hsl(52 100% 55%)";
        ctx.font = "bold 11px monospace";
        ctx.textBaseline = "top";
        const label = `${String(i + 1).padStart(2, "0")} ${rows[i]?.key ?? ""}`;
        ctx.fillText(label, b.x * scale + 4, b.y * scale + 2);
        ctx.fillStyle = "hsl(52 100% 55% / 0.7)";
        ctx.fillText(`${b.sprites.length}`, (b.x + b.w) * scale - 18, b.y * scale + 2);
        // Per-sprite tight box.
        ctx.strokeStyle = "hsl(110 80% 55%)";
        for (const s of b.sprites) {
          ctx.strokeRect(s.x * scale, s.y * scale, s.w * scale, s.h * scale);
        }
      }
    }
  }, [img, grid, layout, mode, rows]);

  const update = (patch: Partial<GridSettings>) =>
    setGrid((g) => (g ? { ...g, ...patch } : g));

  const doExport = async (powerOnly = false) => {
    if (!img) return;
    setBusy(true);
    try {
      let blob: Blob;
      if (mode === "grid" && grid) {
        blob = await exportSprites(img, {
          characterName: character,
          faction: faction || undefined,
          powerUpType: powerUp,
          rows,
          grid,
          skipEmpty,
          powerMovesOnly: powerOnly,
        });
        savePreset(img.naturalWidth, img.naturalHeight, grid);
      } else if (mode === "blocks" && layout) {
        blob = await exportLabelBlocks(img, {
          characterName: character,
          faction: faction || undefined,
          powerUpType: powerUp,
          rows,
          layout,
          skipEmpty,
          powerMovesOnly: powerOnly,
        });
      } else {
        toast.error("No layout detected yet");
        return;
      }
      const suffix = powerOnly ? "-power-moves" : "";
      downloadBlob(blob, `${character}${suffix}.zip`);
      toast.success("Exported.");
    } catch (e) {
      console.error(e);
      toast.error("Export failed: " + (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const reDetect = () => {
    if (!img) return;
    if (mode === "grid") {
      setGrid(detectGrid(img, 128));
      toast.info("Re-detected grid");
    } else {
      const lb = detectLabelBlocks(img, 4, 8);
      setLayout(lb);
      if (lb.blocks.length === 32) setRows(LABEL_BLOCK_ROWS_32);
      toast.info(`Detected ${lb.blocks.length} blocks (${lb.blockCols}×${lb.blockRows})`);
    }
  };

  const blockCount = layout?.blocks.length ?? 0;
  const visibleRowCount = mode === "grid" ? grid?.rows ?? 0 : blockCount;

  return (
    <div className="min-h-screen bg-[hsl(var(--night))] text-[hsl(var(--paper))] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Sticky top action bar — always visible while scrolling so the
            export buttons stay reachable on mobile/short screens. */}
        {img && (mode === "grid" ? grid : layout) && (
          <div
            className="sticky top-0 z-30 -mx-6 px-6 py-2 bg-[hsl(var(--night))]/95 backdrop-blur border-b border-[hsl(var(--hot-pink))]/40 flex flex-wrap items-center gap-2"
            style={{ paddingTop: "calc(env(safe-area-inset-top) + 0.5rem)" }}
          >
            <span className="text-xs text-white/60 mr-auto">
              {character || "untitled"} · {visibleRowCount} {mode === "grid" ? "rows" : "blocks"}
            </span>
            <Button
              disabled={busy}
              onClick={() => doExport(false)}
              size="sm"
              className="bg-[hsl(var(--hot-pink))] hover:bg-[hsl(var(--hot-pink))]/80 text-white font-bold"
            >
              {busy ? "Exporting…" : "Export Game Sprites"}
            </Button>
            <Button
              disabled={busy}
              onClick={() => doExport(true)}
              size="sm"
              variant="secondary"
              className="bg-[hsl(var(--acid-green))]/20 hover:bg-[hsl(var(--acid-green))]/30 text-[hsl(var(--acid-green))] border border-[hsl(var(--acid-green))]/40"
            >
              Power Only
            </Button>
          </div>
        )}

        <header className="border-b-2 border-[hsl(var(--hot-pink))] pb-4">
          <h1 className="text-4xl font-black tracking-tight">
            <span className="text-[hsl(var(--hot-pink))]">LEFTY'S BLOCK</span>{" "}
            <span className="text-[hsl(var(--electric-yellow))]">AUTO SPRITE CUTTER</span>{" "}
            <span className="text-[hsl(var(--acid-green))]">v2</span>
          </h1>
          <p className="text-sm text-white/60 mt-1">
            Uniform grid OR labeled-block design sheets → clean PNG frames + animations.json
          </p>
        </header>

        <Card className="p-4 bg-black/40 border-[hsl(var(--electric-yellow))]/40 flex flex-wrap items-center gap-3">
          <Label className="text-[hsl(var(--electric-yellow))]">Mode</Label>
          <div className="inline-flex rounded border border-white/20 overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setMode("grid");
                setLayout(null);
              }}
              className={`px-3 py-1.5 text-sm font-bold ${
                mode === "grid"
                  ? "bg-[hsl(var(--hot-pink))] text-white"
                  : "bg-black/40 text-white/70 hover:bg-black/60"
              }`}
            >
              Uniform Grid
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("blocks");
                setGrid(null);
              }}
              className={`px-3 py-1.5 text-sm font-bold ${
                mode === "blocks"
                  ? "bg-[hsl(var(--hot-pink))] text-white"
                  : "bg-black/40 text-white/70 hover:bg-black/60"
              }`}
            >
              Label Blocks
            </button>
          </div>
          <span className="text-xs text-white/50">
            {mode === "grid"
              ? "All cells equal size in a regular grid (e.g. 128×128 sheets)."
              : "Each animation lives in a labeled block; sprites inside vary in size/count."}
          </span>
        </Card>

        <Card className="p-4 bg-black/40 border-[hsl(var(--hot-pink))]/40">
          <Label htmlFor="file" className="text-[hsl(var(--electric-yellow))]">
            Upload sprite sheet (PNG/JPG)
          </Label>
          <Input
            id="file"
            type="file"
            accept="image/png,image/jpeg"
            className="bg-black/60 border-white/20 mt-2"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </Card>

        {img && (mode === "grid" ? grid : layout) && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
            <Card className="p-3 bg-black/60 border-white/10 overflow-auto">
              <canvas
                ref={overlayRef}
                style={{ imageRendering: "pixelated", display: "block" }}
              />
              <p className="text-xs text-white/50 mt-2">
                {img.naturalWidth}×{img.naturalHeight}px ·{" "}
                {mode === "grid" && grid
                  ? `${grid.cols} cols × ${grid.rows} rows · cell ${grid.cellW}×${grid.cellH}`
                  : layout
                  ? `${layout.blocks.length} blocks (${layout.blockCols}×${layout.blockRows}) · ${layout.blocks.reduce((n, b) => n + b.sprites.length, 0)} sprites detected`
                  : ""}
              </p>
            </Card>

            <div className="space-y-4">
              <Card className="p-4 bg-black/60 border-[hsl(var(--acid-green))]/40 space-y-3">
                <h2 className="font-bold text-[hsl(var(--acid-green))]">Character</h2>
                <Field label="Name">
                  <Input value={character} onChange={(e) => setCharacter(e.target.value)} className="bg-black/60 border-white/20" />
                </Field>
                <Field label="Faction">
                  <Input value={faction} onChange={(e) => setFaction(e.target.value)} className="bg-black/60 border-white/20" />
                </Field>
                <Field label="Power Up">
                  <select
                    className="w-full bg-black/60 border border-white/20 rounded px-2 py-1 text-sm"
                    value={powerUp}
                    onChange={(e) => setPowerUp(e.target.value as any)}
                  >
                    <option>Rage</option>
                    <option>Groove</option>
                    <option>Charge</option>
                    <option>Queso</option>
                  </select>
                </Field>
              </Card>

              {mode === "grid" && grid && (
                <Card className="p-4 bg-black/60 border-[hsl(var(--hot-pink))]/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-[hsl(var(--hot-pink))]">Grid</h2>
                    <Button size="sm" variant="secondary" onClick={reDetect}>
                      Re-detect
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <NumField label="Start X" v={grid.startX} on={(n) => update({ startX: n })} />
                    <NumField label="Start Y" v={grid.startY} on={(n) => update({ startY: n })} />
                    <NumField label="Cell W" v={grid.cellW} on={(n) => update({ cellW: n })} />
                    <NumField label="Cell H" v={grid.cellH} on={(n) => update({ cellH: n })} />
                    <NumField label="Spacing X" v={grid.spacingX} on={(n) => update({ spacingX: n })} />
                    <NumField label="Spacing Y" v={grid.spacingY} on={(n) => update({ spacingY: n })} />
                    <NumField label="Cols" v={grid.cols} on={(n) => update({ cols: n })} />
                    <NumField label="Rows" v={grid.rows} on={(n) => update({ rows: n })} />
                  </div>
                  <label className="flex items-center gap-2 text-sm pt-1">
                    <Checkbox checked={skipEmpty} onCheckedChange={(v) => setSkipEmpty(!!v)} />
                    Skip empty cells
                  </label>
                </Card>
              )}

              {mode === "blocks" && layout && (
                <Card className="p-4 bg-black/60 border-[hsl(var(--hot-pink))]/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-[hsl(var(--hot-pink))]">Blocks</h2>
                    <Button size="sm" variant="secondary" onClick={reDetect}>
                      Re-detect
                    </Button>
                  </div>
                  <p className="text-xs text-white/60">
                    {layout.blocks.length} blocks · grid {layout.blockCols}×
                    {layout.blockRows}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setRows(LABEL_BLOCK_ROWS_32)}
                    >
                      Load 32-row preset
                    </Button>
                  </div>
                  <label className="flex items-center gap-2 text-sm pt-1">
                    <Checkbox checked={skipEmpty} onCheckedChange={(v) => setSkipEmpty(!!v)} />
                    Skip empty blocks
                  </label>
                </Card>
              )}

              <Card className="p-4 bg-black/60 border-[hsl(var(--electric-yellow))]/40 space-y-2 max-h-[400px] overflow-auto">
                <h2 className="font-bold text-[hsl(var(--electric-yellow))]">
                  {mode === "grid" ? "Row names" : "Block names"}
                </h2>
                {rows.slice(0, visibleRowCount).map((r, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-xs text-white/40 w-6 tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Input
                      value={r.key}
                      onChange={(e) => {
                        const next = [...rows];
                        next[i] = { ...next[i], key: e.target.value };
                        setRows(next);
                      }}
                      className="bg-black/60 border-white/20 h-7 text-xs"
                    />
                    {mode === "blocks" && layout && (
                      <span className="text-[10px] text-white/50 tabular-nums w-6 text-right">
                        {layout.blocks[i]?.sprites.length ?? 0}
                      </span>
                    )}
                    {r.powerMove && (
                      <span className="text-[10px] px-1 rounded bg-[hsl(var(--hot-pink))]/30 text-[hsl(var(--hot-pink))]">
                        PWR
                      </span>
                    )}
                  </div>
                ))}
              </Card>

              <div className="space-y-2">
                <Button
                  disabled={busy}
                  onClick={() => doExport(false)}
                  className="w-full bg-[hsl(var(--hot-pink))] hover:bg-[hsl(var(--hot-pink))]/80 text-white font-bold"
                >
                  {busy ? "Exporting…" : "Export Game Sprites"}
                </Button>
                <Button
                  disabled={busy}
                  onClick={() => doExport(true)}
                  variant="secondary"
                  className="w-full bg-[hsl(var(--acid-green))]/20 hover:bg-[hsl(var(--acid-green))]/30 text-[hsl(var(--acid-green))] border border-[hsl(var(--acid-green))]/40"
                >
                  Export Power Moves Only
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs text-white/60">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function NumField({ label, v, on }: { label: string; v: number; on: (n: number) => void }) {
  return (
    <div>
      <Label className="text-[10px] text-white/50 uppercase">{label}</Label>
      <Input
        type="number"
        value={v}
        onChange={(e) => on(parseInt(e.target.value) || 0)}
        className="bg-black/60 border-white/20 h-8 text-sm"
      />
    </div>
  );
}