import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { importFighter } from "@/game/sprites/customFightersStore";

interface ImportFighterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported?: (fighterId: string) => void;
}

const STAT_KEYS = ["power", "speed", "defense", "range", "meterGain"] as const;
type StatKey = (typeof STAT_KEYS)[number];
const STAT_LABEL: Record<StatKey, string> = {
  power: "POWER", speed: "SPEED", defense: "DEFENSE", range: "RANGE", meterGain: "METER GAIN",
};

export function ImportFighterDialog({ open, onOpenChange, onImported }: ImportFighterDialogProps) {
  const [name, setName] = useState("");
  const [faction, setFaction] = useState("");
  const [bio, setBio] = useState("");
  const [playstyle, setPlaystyle] = useState("");
  const [weapon, setWeapon] = useState("");
  const [stats, setStats] = useState<Record<StatKey, number>>({
    power: 5, speed: 5, defense: 5, range: 5, meterGain: 5,
  });
  const [cellSize, setCellSize] = useState(128);
  const [sheetFile, setSheetFile] = useState<File | null>(null);
  const [portraitFile, setPortraitFile] = useState<File | null>(null);
  const [sheetPreview, setSheetPreview] = useState<string | null>(null);
  const [portraitPreview, setPortraitPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const sheetInfo = useRef<{ w: number; h: number } | null>(null);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setName(""); setFaction(""); setBio(""); setPlaystyle(""); setWeapon("");
      setStats({ power: 5, speed: 5, defense: 5, range: 5, meterGain: 5 });
      setCellSize(128);
      setSheetFile(null); setPortraitFile(null);
      setSheetPreview(null); setPortraitPreview(null);
      sheetInfo.current = null;
    }
  }, [open]);

  const onSheetChange = (file: File | null) => {
    setSheetFile(file);
    if (sheetPreview) URL.revokeObjectURL(sheetPreview);
    if (!file) { setSheetPreview(null); return; }
    const url = URL.createObjectURL(file);
    setSheetPreview(url);
    const img = new Image();
    img.onload = () => {
      sheetInfo.current = { w: img.naturalWidth, h: img.naturalHeight };
      // Auto-detect cell size from height (20 rows): h/20 if it's a clean integer
      const guess = Math.round(img.naturalHeight / 20);
      if (guess >= 32 && guess <= 512) setCellSize(guess);
    };
    img.src = url;
  };

  const onPortraitChange = (file: File | null) => {
    setPortraitFile(file);
    if (portraitPreview) URL.revokeObjectURL(portraitPreview);
    setPortraitPreview(file ? URL.createObjectURL(file) : null);
  };

  const canSubmit = name.trim().length > 0 && sheetFile !== null && !busy;

  const onSubmit = async () => {
    if (!sheetFile) return;
    setBusy(true);
    try {
      const id = await importFighter({
        name: name.trim(),
        faction: faction.trim() || undefined,
        bio: bio.trim() || undefined,
        playstyle: playstyle.trim() || undefined,
        weapon: weapon.trim() || undefined,
        ...stats,
        cellSize,
        sheetFile,
        portraitFile,
      });
      toast.success(`${name} imported! Pick them on the select screen.`);
      onImported?.(id);
      onOpenChange(false);
    } catch (e) {
      console.error(e);
      toast.error("Import failed: " + (e instanceof Error ? e.message : "unknown error"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-hot-pink">IMPORT FIGHTER</DialogTitle>
          <DialogDescription>
            Upload a sprite sheet matching the 20-row Lefty's Block template (128×128 cells, anchor bottom-center).
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          {/* Files */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Sprite sheet (PNG)<span className="text-hot-pink">*</span></Label>
              <Input
                type="file"
                accept="image/png,image/webp"
                onChange={(e) => onSheetChange(e.target.files?.[0] ?? null)}
              />
              {sheetPreview && (
                <div className="border-2 border-ink rounded p-1 bg-night/40 max-h-40 overflow-hidden">
                  <img src={sheetPreview} alt="sheet preview" className="w-full h-auto object-contain max-h-36" />
                </div>
              )}
              {sheetInfo.current && (
                <p className="text-xs text-muted-foreground">
                  {sheetInfo.current.w}×{sheetInfo.current.h} • cell ≈ {cellSize}px
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Portrait (optional)</Label>
              <Input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => onPortraitChange(e.target.files?.[0] ?? null)}
              />
              {portraitPreview && (
                <div className="border-2 border-ink rounded p-1 bg-night/40 w-24 h-32 overflow-hidden">
                  <img src={portraitPreview} alt="portrait" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          {/* Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Name<span className="text-hot-pink">*</span></Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Dani" maxLength={32} />
            </div>
            <div className="space-y-1.5">
              <Label>Faction</Label>
              <Input value={faction} onChange={(e) => setFaction(e.target.value)} placeholder="More Cheese" maxLength={48} />
            </div>
            <div className="space-y-1.5">
              <Label>Playstyle</Label>
              <Input value={playstyle} onChange={(e) => setPlaystyle(e.target.value)} placeholder="Aggressive / Combo" maxLength={48} />
            </div>
            <div className="space-y-1.5">
              <Label>Weapon</Label>
              <Input value={weapon} onChange={(e) => setWeapon(e.target.value)} placeholder="Electric Guitar" maxLength={48} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Bio</Label>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Short fighter bio…"
              maxLength={400}
              rows={3}
            />
          </div>

          {/* Stats */}
          <div className="space-y-2">
            <Label className="font-display">STATS</Label>
            <div className="grid gap-2">
              {STAT_KEYS.map((k) => (
                <div key={k} className="grid grid-cols-[110px_1fr_36px] items-center gap-2">
                  <span className="font-punk text-xs">{STAT_LABEL[k]}</span>
                  <Slider
                    value={[stats[k]]}
                    min={1} max={10} step={1}
                    onValueChange={(v) => setStats((s) => ({ ...s, [k]: v[0] }))}
                  />
                  <span className="font-display text-sm text-electric-yellow text-right">{stats[k]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Cell size (px)</Label>
            <Input
              type="number"
              min={32} max={512} step={1}
              value={cellSize}
              onChange={(e) => setCellSize(Math.max(32, Math.min(512, Number(e.target.value) || 128)))}
            />
            <p className="text-xs text-muted-foreground">
              Auto-detected from sheet height (sheet height ÷ 20 rows). Default 128.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
          <Button onClick={onSubmit} disabled={!canSubmit}>
            {busy ? "Importing…" : "Import Fighter"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}