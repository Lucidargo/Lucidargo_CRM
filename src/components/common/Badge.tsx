import { cx } from '../../utils/helpers';
export default function Badge({ className, children }) {
  return <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', className)}>{children}</span>;
}
