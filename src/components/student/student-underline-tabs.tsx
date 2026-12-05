'use client';

export interface StudentUnderlineTabItem<T extends string = string> {
  id: T;
  label: string;
}

export function StudentUnderlineTabs<T extends string>({
  tabs,
  activeTab,
  onTabChange,
  ariaLabel,
}: {
  tabs: ReadonlyArray<StudentUnderlineTabItem<T>>;
  activeTab: T;
  onTabChange: (id: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
      className="grid border-b border-[#E5E7EB]"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabChange(tab.id)}
            className={`py-3 text-center text-[12.5px] sm:text-[13px] font-semibold border-b-2 transition-colors cursor-pointer ${
              isActive
                ? 'border-[#34D399] text-[#22C58B]'
                : 'border-transparent text-[#64748B] hover:text-[#111827]'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
