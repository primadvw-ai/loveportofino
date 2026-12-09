import type { Lang } from './i18n';
import bikeData from '../data/bike.json';

export type BikeCat = 'golfo' | 'entroterra';
export type Diff = 'easy' | 'mid' | 'hard';
export interface BikeRoute {
  cat: BikeCat; n: number; name: string; slug: string; diff: Diff; km: number; gain: number;
  start: string; via: string; note: string | null; loop: string | null; oneway?: boolean;
  gpx: string | null;
  src?: Record<Lang, string>; desc?: Record<Lang, string>; family?: boolean;
  links: { rwgps: string | null; wikiloc: string | null; outdooractive: string | null; komoot: string | null };
  poly: [number, number][] | null; prof: [number, number][] | null;
}
export const routes = bikeData as unknown as BikeRoute[];
export const CATS: BikeCat[] = ['golfo', 'entroterra'];

export const CAT: Record<BikeCat, { label: Record<Lang, string>; claim: Record<Lang, string>; intro: Record<Lang, string>; map: string }> = {
  golfo: { label: {"it": "Il golfo", "de": "Der Golf", "en": "The gulf"}, claim: {"it": "La costa del Tigullio, curva dopo curva", "de": "Die Küste des Tigullio, Kurve um Kurve", "en": "The Tigullio coast, bend after bend"}, intro: {"it": "La strada a mare verso Portofino e l’Aurelia verso Chiavari: panorami da cartolina e brevi salite.", "de": "Die Küstenstraße nach Portofino und die Aurelia nach Chiavari: Postkartenblicke und kurze Anstiege.", "en": "The coast road to Portofino and the Aurelia to Chiavari: postcard views and short climbs."}, map: '' },
  entroterra: { label: {"it": "Le alture", "de": "Die Höhen", "en": "The heights"}, claim: {"it": "Salite brevi e intense sopra il mare", "de": "Kurze, intensive Anstiege über dem Meer", "en": "Short, intense climbs above the sea"}, intro: {"it": "Il santuario di Montallegro sopra Rapallo e il Passo della Ruta, porta del Parco di Portofino.", "de": "Das Heiligtum Montallegro über Rapallo und der Ruta-Pass, Tor zum Park von Portofino.", "en": "The Montallegro sanctuary above Rapallo and the Ruta pass, gateway to the Portofino park."}, map: '' },
};

export const DIFF: Record<Diff, Record<Lang, string>> = {
  easy: { it: 'Facile', de: 'Leicht', en: 'Easy' },
  mid: { it: 'Intermedio', de: 'Mittel', en: 'Intermediate' },
  hard: { it: 'Difficile', de: 'Schwer', en: 'Hard' },
};

export const NOTES: Record<string, Record<Lang, string>> = {
  portofino: {"it": "Strada stretta e trafficata. Sola andata; si torna sulla stessa strada o in battello.", "de": "Schmale, belebte Straße. Einfache Strecke; zurück auf demselben Weg oder mit dem Schiff.", "en": "A narrow, busy road. One way; back the same way or by ferry."},
  chiavari: {"it": "Strada statale con traffico. Sola andata; rientro in treno.", "de": "Staatsstraße mit Verkehr. Einfache Strecke; Rückfahrt mit der Bahn.", "en": "A main road with traffic. One way; back by train."},
  montallegro: {"it": "Pendenze molto impegnative. Per ciclisti allenati o in e-bike; in alternativa c’è la funivia.", "de": "Sehr anspruchsvolle Steigungen. Für Trainierte oder mit E-Bike; alternativ gibt es die Seilbahn.", "en": "Very demanding gradients. For fit riders or e-bikes; there is also a cable car."},
  ruta: {"it": "Salita costante su strade secondarie. Sola andata.", "de": "Gleichmäßiger Anstieg auf Nebenstraßen. Einfache Strecke.", "en": "A steady climb on minor roads. One way."},
  sestri: {"it": "Tutto in piano, in parte su lungomare. Sola andata.", "de": "Ganz flach, teils auf der Promenade. Einfache Strecke.", "en": "Entirely flat, partly on the seafront. One way."},
  moneglia: {"it": "Salita di circa 300 metri. Il tracciato evita le gallerie a senso alternato sulla costa. Sola andata.", "de": "Anstieg von etwa 300 Metern. Die Route meidet die einspurigen Ampeltunnel an der Küste. Einfache Strecke.", "en": "A climb of about 300 metres. The route avoids the single-lane tunnels on the coast. One way."},
  fontanabuona: {"it": "Falsopiano costante su strada provinciale con traffico nelle ore di punta. Sola andata.", "de": "Stetig leicht ansteigend auf der Provinzstraße, mit Verkehr zu Stoßzeiten. Einfache Strecke.", "en": "A gentle, steady incline on a provincial road with rush-hour traffic. One way."},
};

export const fmtKm = (km: number, lang: Lang) => (lang === 'en' ? String(km) : String(km).replace('.', ','));

export const oneWay = (r: BikeRoute) => !!r.oneway;

/** Percorso SVG dalla traccia, in un riquadro w×h */
export function routePath(poly: [number, number][] | null, w = 400, h = 300, pad = 16) {
  if (!poly || poly.length < 2) return { d: '', start: null as null | [number, number] };
  const lat0 = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const xs = poly.map((p) => p[0] * k), ys = poly.map((p) => -p[1]);
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
  const s = Math.min((w - 2 * pad) / (maxx - minx || 1), (h - 2 * pad) / (maxy - miny || 1));
  const ox = (w - (maxx - minx) * s) / 2, oy = (h - (maxy - miny) * s) / 2;
  const pts = xs.map((x, i) => [ox + (x - minx) * s, oy + (ys[i] - miny) * s] as [number, number]);
  return { d: 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), start: pts[0] };
}

/** Profilo altimetrico SVG */
export function profilePath(prof: [number, number][] | null, w = 800, h = 160, pad = 6) {
  if (!prof || prof.length < 2) return { line: '', area: '', min: 0, max: 0 };
  const maxd = prof[prof.length - 1][0] || 1;
  const es = prof.map((p) => p[1]);
  const min = Math.min(...es), max = Math.max(...es);
  const sy = (h - 2 * pad) / (max - min || 1);
  const pts = prof.map((p) => [(p[0] / maxd) * w, h - pad - (p[1] - min) * sy]);
  const line = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  return { line, area: line + `L${w} ${h}L0 ${h}Z`, min: Math.round(min), max: Math.round(max) };
}
