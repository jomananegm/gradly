import { charts, type ChartId } from "@/data/content";
export function SizeTable({ chart }: { chart: ChartId }) {
  const c = charts[chart];
  return (
    <div className="overflow-x-auto"><table className="w-full min-w-[330px] border-collapse text-start tabular-nums"><caption className="mb-2 text-start text-sm text-navy/75">{c.note}</caption>
      <thead><tr className="border-b border-navy">{["Size", ...c.cols].map((h) => <th key={h} scope="col" className="heading py-2.5 pe-3 text-start text-sm">{h}</th>)}</tr></thead>
      <tbody>{c.rows.map((r) => <tr key={r[0]} className="border-b border-silver">{r.map((v, i) => i ? <td key={i} className="py-2.5 pe-3">{v}</td> : <th key={i} scope="row" className="heading py-2.5 pe-3 text-start">{v}</th>)}</tr>)}</tbody></table></div>
  );
}
