import clsx from 'clsx';
export default function Badge({ status, label, className }) {
  const cls = `badge-${status}`;
  return <span className={clsx('badge', cls, className)}>{label || status}</span>;
}
