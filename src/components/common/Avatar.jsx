import { getInitials } from '../../utils';
import clsx from 'clsx';

export default function Avatar({ src, name = '', size = 'md', className }) {
  const sizes = { xs: 'w-6 h-6 text-[10px]', sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-xl' };
  const base = clsx('rounded-full flex items-center justify-center font-semibold shrink-0', sizes[size], className);
  if (src) return <img src={src} alt={name} className={clsx(base, 'object-cover')} />;
  return <div className={clsx(base, 'bg-primary-100 text-primary-700')}>{getInitials(name)}</div>;
}
