import { cx } from '../../utils/helpers';
/** Lightweight presentational table: columns = [{ key, label, render?, className? }] */
export default function Table({ columns, rows, rowKey = 'id' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-slate-500 border-b border-line">
            {columns.map((c) => <th key={c.key} className={cx('px-4 py-3 font-medium whitespace-nowrap', c.className)}>{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[rowKey]} className="border-b border-line last:border-0 hover:bg-slate-50/70">
              {columns.map((c) => <td key={c.key} className={cx('px-4 py-3', c.className)}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
