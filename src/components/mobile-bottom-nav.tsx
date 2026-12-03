
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface NavLink {
  href: string;
  label: string;
  icon: React.ReactNode;
}

interface MobileBottomNavProps {
  links: NavLink[];
}

export function MobileBottomNav({ links }: MobileBottomNavProps) {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-background border-t md:hidden">
      <div
        className="grid h-full max-w-lg mx-auto font-medium"
        style={{ gridTemplateColumns: `repeat(${Math.max(1, links.length)}, minmax(0, 1fr))` }}
      >
        {links.map(({ href, label, icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "inline-flex flex-col items-center justify-center px-1 sm:px-4 hover:bg-muted group min-w-0",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <div className={cn(
                "p-1.5 sm:p-2 rounded-full transition-colors group-hover:bg-primary/10",
                isActive ? "bg-primary/10" : ""
              )}>
                {icon}
              </div>
              <span className={cn(
                "text-[10.5px] sm:text-xs mt-0.5 sm:mt-1 whitespace-nowrap truncate max-w-full transition-colors",
                isActive ? "font-semibold" : ""
              )}>{label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
