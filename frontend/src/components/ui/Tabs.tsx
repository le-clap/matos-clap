import { cn } from '@/lib/utils';

export interface TabItem<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        '-mb-px flex items-stretch gap-6 overflow-x-auto border-b border-border',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            onClick={() => onChange(item.value)}
            aria-pressed={active}
            className={cn(
              '-mb-px inline-flex items-baseline gap-1.5 whitespace-nowrap border-b-2 pb-3 text-[15px] font-medium transition-colors',
              active
                ? 'border-content text-content'
                : 'border-transparent text-content-muted hover:text-content',
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span className="text-[13px] text-content-faint tabular-nums">{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
