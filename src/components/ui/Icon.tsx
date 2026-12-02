import { iconPaths, type IconName } from './iconPaths';

export type { IconName };

const SIZES = { xs: 14, s: 16, m: 20, l: 24, xl: 30 } as const;

interface IconProps {
  name: IconName;
  size?: keyof typeof SIZES;
  className?: string;
  /** Accessible name. Omit for decorative icons (they are hidden from assistive tech). */
  title?: string;
}

export function Icon({ name, size = 'm', className, title }: IconProps) {
  const px = SIZES[size];
  return (
    <svg
      viewBox="0 0 24 24"
      width={px}
      height={px}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`ic${className ? ` ${className}` : ''}`}
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true, focusable: false })}
      dangerouslySetInnerHTML={{ __html: iconPaths[name] }}
    />
  );
}
