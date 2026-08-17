import { cn } from '@/lib/utils';
import { getKudosIconPathProps, KUDOS_ICON_VIEWBOX } from '@extension/shared';
import type { ComponentPropsWithoutRef } from 'react';

type KudosToggleProps = Omit<ComponentPropsWithoutRef<'button'>, 'onClick' | 'children'> & {
  isActive: boolean;
  onToggle: () => void;
  size?: number;
};

export const KudosToggle = ({ isActive, onToggle, size = 48, className, ...props }: KudosToggleProps) => {
  const pathProps = getKudosIconPathProps(isActive);

  return (
    <button
      type="button"
      className={cn(
        'inline-flex cursor-pointer items-center justify-center overflow-visible rounded-xl border-0 bg-transparent px-3 pb-3 pt-4 transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FC5200]',
        isActive && 'sk-kudos-active',
        className,
      )}
      aria-pressed={isActive}
      aria-label={isActive ? 'Stop Kudos' : 'Start Kudos'}
      title={isActive ? 'Stop Kudos' : 'Start Kudos'}
      onClick={onToggle}
      {...props}>
      <svg viewBox={KUDOS_ICON_VIEWBOX} width={size} height={size} overflow="visible" aria-hidden="true">
        <path
          d={pathProps.d}
          fill={pathProps.fill}
          stroke={pathProps.stroke}
          strokeWidth={pathProps.strokeWidth}
          strokeLinejoin={pathProps.strokeLinejoin}
        />
      </svg>
    </button>
  );
};
