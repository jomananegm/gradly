"use client";
import { Trash2 } from "lucide-react";
import { syncLook } from "@/lib/fitting/api";
import { worn } from "@/lib/fitting/catalog";
import { pictures, usePicture } from "@/lib/fitting/photo";
import { fit, useFit, type SavedLook } from "@/lib/fitting/store";
import { Panel } from "../Dialog";
import { Figure } from "./Figure";
function Card({ look, onWear }: { look: SavedLook; onWear: (l: SavedLook) => void }) {
  const s = useFit(), made = usePicture(look.result ? `result:${look.result}` : null), mine = usePicture(`look:${look.id}`), url = made || mine;
  const name = (v: string) => fit.set((x) => ({ looks: x.looks.map((l) => (l.id === look.id ? { ...l, name: v.slice(0, 24) } : l)) }));
  return (
    <li className="grid grid-cols-[7rem_1fr] gap-4 border-b border-silver py-5 first:pt-0" data-testid="saved-look">
      <div className="h-44 bg-tile">{url ? <img src={url} alt={`You in ${look.name}`} className="h-full w-full object-cover object-top" /> : <Figure outfit={look.outfit} profile={s.profile} className="h-full w-full" />}</div>
      <div className="flex min-w-0 flex-col"><input aria-label="Name of this look" value={look.name} onChange={(e) => name(e.target.value)} onBlur={() => { if (!look.name.trim()) name("My look"); void syncLook(fit.get().looks.find((l) => l.id === look.id)!); }} className="heading w-full border-b border-transparent bg-transparent py-1 focus:border-navy" /><p className="text-sm">{worn(look.outfit).map((w) => w.piece.name).join(", ")}</p>
        <div className="mt-auto flex items-center justify-between"><button type="button" onClick={() => onWear(look)} className="link min-h-11 py-2">Wear this</button><button type="button" aria-label={`Delete ${look.name}`} onClick={() => { fit.set((x) => ({ looks: x.looks.filter((l) => l.id !== look.id) })); if (look.result && !fit.get().results.some((r) => r.id === look.result)) void pictures.remove(`result:${look.result}`); void pictures.remove(`look:${look.id}`); void syncLook(look, true); }} className="grid size-11 place-items-center"><Trash2 size={18} /></button></div></div>
    </li>
  );
}
export function SavedLooks({ open, onClose, onWear }: { open: boolean; onClose: () => void; onWear: (l: SavedLook) => void }) {
  const { looks } = useFit();
  return <Panel open={open} onClose={onClose} title={`Saved looks${looks.length ? ` (${looks.length})` : ""}`}>{looks.length ? <ul>{looks.map((l) => <Card key={l.id} look={l} onWear={onWear} />)}</ul> : <div className="py-8"><p className="display-md">Nothing saved yet.</p><p className="mt-2">Put an outfit together and press Save look. It stays on this device.</p></div>}</Panel>;
}
