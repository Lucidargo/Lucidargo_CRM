import { initials, cx } from '../../utils/helpers';

export interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg' | string;
  className?: string;
}

export default function Avatar({ name, size = 'md', className = '' }: AvatarProps) {
  const s = ({ sm: 'h-7 w-7 text-[10px]', md: 'h-9 w-9 text-xs', lg: 'h-12 w-12 text-sm' } as Record<string, string>)[size] || 'h-9 w-9 text-xs';
  return <span className={cx('inline-grid place-items-center rounded-full bg-gradient-to-br from-[#EDE9FE] to-[#E0E7FF] text-[#5B21B6] font-bold shrink-0 ring-1 ring-violet-200/70', s, className)}>{initials(name)}</span>;
}
