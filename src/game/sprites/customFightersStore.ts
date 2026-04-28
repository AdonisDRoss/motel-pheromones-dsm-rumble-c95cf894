import { supabase } from "@/integrations/supabase/client";
import { importMegaSheetFighter } from "./sheetSlicer";
import {
  unregisterCustomFighter,
  listCustomFighters,
  type CustomFighterMeta,
} from "./manifest";

const BUCKET = "sprite-sheets";

export interface ImportFighterInput {
  name: string;
  faction?: string;
  bio?: string;
  playstyle?: string;
  weapon?: string;
  power: number;
  speed: number;
  defense: number;
  range: number;
  meterGain: number;
  cellSize: number;
  sheetFile: File;
  portraitFile: File | null;
}

function rid() {
  return Math.random().toString(36).slice(2, 10);
}

/** Upload sheet + portrait, persist row, register fighter at runtime. */
export async function importFighter(input: ImportFighterInput): Promise<string> {
  const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32) || "fighter";
  const stamp = `${Date.now()}-${rid()}`;

  const sheetPath = `sheets/${slug}-${stamp}.png`;
  const { error: sErr } = await supabase.storage.from(BUCKET).upload(sheetPath, input.sheetFile, {
    cacheControl: "3600",
    upsert: false,
    contentType: input.sheetFile.type || "image/png",
  });
  if (sErr) throw sErr;
  const sheetUrl = supabase.storage.from(BUCKET).getPublicUrl(sheetPath).data.publicUrl;

  let portraitUrl = sheetUrl;
  if (input.portraitFile) {
    const portraitPath = `portraits/${slug}-${stamp}.png`;
    const { error: pErr } = await supabase.storage.from(BUCKET).upload(portraitPath, input.portraitFile, {
      cacheControl: "3600",
      upsert: false,
      contentType: input.portraitFile.type || "image/png",
    });
    if (pErr) throw pErr;
    portraitUrl = supabase.storage.from(BUCKET).getPublicUrl(portraitPath).data.publicUrl;
  }

  const { data: row, error: rErr } = await supabase
    .from("custom_fighters")
    .insert({
      name: input.name,
      faction: input.faction ?? null,
      bio: input.bio ?? null,
      playstyle: input.playstyle ?? null,
      weapon: input.weapon ?? null,
      power: input.power,
      speed: input.speed,
      defense: input.defense,
      range_stat: input.range,
      meter_gain: input.meterGain,
      sheet_url: sheetUrl,
      portrait_url: portraitUrl,
      cell_size: input.cellSize,
    })
    .select()
    .single();
  if (rErr || !row) throw rErr ?? new Error("insert failed");

  const fighterId = `custom:${row.id}`;
  await importMegaSheetFighter({
    meta: {
      id: fighterId,
      name: input.name,
      faction: input.faction,
      bio: input.bio,
      playstyle: input.playstyle,
      weapon: input.weapon,
      power: input.power,
      speed: input.speed,
      defense: input.defense,
      range: input.range,
      meterGain: input.meterGain,
    },
    sheetUrl,
    portraitUrl,
    cellSize: input.cellSize,
  });
  return fighterId;
}

/** Pull every saved custom fighter from the cloud and register them. */
export async function loadAllCustomFighters(): Promise<void> {
  const { data, error } = await supabase.from("custom_fighters").select("*").order("created_at");
  if (error || !data) return;

  const known = new Set(listCustomFighters().map((f) => f.id));
  for (const row of data) {
    const id = `custom:${row.id}`;
    if (known.has(id)) continue;
    try {
      await importMegaSheetFighter({
        meta: {
          id,
          name: row.name,
          faction: row.faction ?? undefined,
          bio: row.bio ?? undefined,
          playstyle: row.playstyle ?? undefined,
          weapon: row.weapon ?? undefined,
          power: row.power,
          speed: row.speed,
          defense: row.defense,
          range: row.range_stat,
          meterGain: row.meter_gain,
        },
        sheetUrl: row.sheet_url,
        portraitUrl: row.portrait_url ?? row.sheet_url,
        cellSize: row.cell_size ?? 128,
      });
    } catch (e) {
      console.warn("[customFighters] failed to load", row.name, e);
    }
  }
}

export async function deleteCustomFighter(fighterId: string): Promise<void> {
  const rowId = fighterId.replace(/^custom:/, "");
  await supabase.from("custom_fighters").delete().eq("id", rowId);
  unregisterCustomFighter(fighterId);
}

export type { CustomFighterMeta };