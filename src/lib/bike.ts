import type { Lang } from './i18n';
import bikeData from '../data/bike.json';

export type BikeCat = 'mare' | 'apuane';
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
export const CATS: BikeCat[] = ['mare', 'apuane'];

export const CAT: Record<BikeCat, { label: Record<Lang, string>; claim: Record<Lang, string>; intro: Record<Lang, string>; map: string }> = {
  mare: { label: { it: 'Lungomare', de: 'Uferpromenade', en: 'Seafront' }, claim: { it: 'La Tigullio in piano, con il mare accanto', de: 'Die Tigullio ganz flach, mit dem Meer daneben', en: 'Tigullio on the flat, with the sea alongside' }, intro: { it: 'Il viale a mare verso Viareggio e Marina di Massa e la strada per Pietrasanta: percorsi pianeggianti, per tutti.', de: 'Die Promenade nach Viareggio und Marina di Massa und der Weg nach Pietrasanta: flache Strecken für alle.', en: 'The seafront to Viareggio and Marina di Massa and the road to Pietrasanta: flat routes for everyone.' }, map: '' },
  apuane: { label: { it: 'Alpi Apuane', de: 'Apuanische Alpen', en: 'Apuan Alps' }, claim: { it: 'Le montagne del marmo, a mezz’ora dal mare', de: 'Die Marmorberge, eine halbe Stunde vom Meer', en: 'The marble mountains, half an hour from the sea' }, intro: { it: 'Le valli alle spalle di Seravezza, tra cave e borghi di montagna. Per ciclisti allenati o in e-bike.', de: 'Die Täler hinter Seravezza, zwischen Marmorbrüchen und Bergdörfern. Für Trainierte oder mit E-Bike.', en: 'The valleys behind Seravezza, among quarries and mountain villages. For fit riders or e-bikes.' }, map: '' },
};

export const DIFF: Record<Diff, Record<Lang, string>> = {
  easy: { it: 'Facile', de: 'Leicht', en: 'Easy' },
  mid: { it: 'Intermedio', de: 'Mittel', en: 'Intermediate' },
  hard: { it: 'Difficile', de: 'Schwer', en: 'Hard' },
};

export const NOTES: Record<string, Record<Lang, string>> = {
  viareggio: { it: 'Adatto a qualsiasi bicicletta, percorribile tutto l’anno. Sola andata; si torna sulla stessa strada o in treno da Viareggio.', de: 'Für jedes Rad geeignet, ganzjährig befahrbar. Einfache Strecke; zurück auf demselben Weg oder mit dem Zug ab Viareggio.', en: 'Suitable for any bike, rideable all year round. One way; return the same way or by train from Viareggio.' },
  massa: { it: 'Sola andata, si torna sulla stessa strada. D’estate il lungomare è molto frequentato.', de: 'Einfache Strecke, zurück auf demselben Weg. Im Sommer ist die Promenade sehr belebt.', en: 'One way, back the same way. In summer the seafront is busy.' },
  pietrasanta: { it: 'Adatto a tutti, con alcuni tratti su strade urbane aperte al traffico.', de: 'Für alle geeignet, mit einigen Abschnitten auf Stadtstraßen mit Verkehr.', en: 'Suitable for everyone, with some stretches on town roads open to traffic.' },
  levigliani: { it: 'Strada di montagna aperta al traffico, anche dei mezzi pesanti delle cave: luci accese e attenzione. Per ciclisti allenati o in e-bike.', de: 'Bergstraße mit Verkehr, auch Lastwagen aus den Marmorbrüchen: Licht an und Vorsicht. Für Trainierte oder mit E-Bike.', en: 'A mountain road open to traffic, including quarry lorries: lights on and take care. For fit riders or e-bikes.' },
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
