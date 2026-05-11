import Image from 'next/image';
import { cn } from '@/lib/utils';

// Intrinsic dimensions of /public/brand/cobian-logo.png — 342 × 147 (~2.33:1).
// Passing the true ratio prevents the browser from squashing the wordmark when
// CSS sets height + width:auto.
const INTRINSIC_W = 684; // 2× for retina sharpness
const INTRINSIC_H = 294;

const sizes = {
  sm: 'h-6 w-auto',
  md: 'h-9 w-auto',
  lg: 'h-14 w-auto',
  xl: 'h-20 w-auto',
};

export function BrandMark({
  tone = 'dark',
  size = 'md',
  className,
  priority,
}: {
  // dark = native green/silver logo (use on light bg).
  // light = inverted via CSS filter (use on green/dark bg).
  tone?: 'dark' | 'light';
  size?: keyof typeof sizes;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/brand/cobian-logo.png"
      alt="Selladores Cobian"
      width={INTRINSIC_W}
      height={INTRINSIC_H}
      priority={priority}
      className={cn(sizes[size], tone === 'light' && 'logo-invert', className)}
    />
  );
}
