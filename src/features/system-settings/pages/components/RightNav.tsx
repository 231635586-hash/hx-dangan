/**
 * RightNav 右侧分组快速导航（M3 字段库）
 *
 * 点击分组名 → 滚动到对应分组
 * 当前可见分组高亮
 */

import React, { useEffect, useState } from 'react';
import type { FieldGroup } from '../../../types/field';

export interface RightNavProps {
  groups: FieldGroup[];
  fieldCountByGroup: Map<string, number>;
}

export const RightNav: React.FC<RightNavProps> = ({ groups, fieldCountByGroup }) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (groups.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // 找到第一个可见的分组
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => Number(a.target.getAttribute('data-order')) - Number(b.target.getAttribute('data-order')));
        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-100px 0px -70% 0px', threshold: 0 }
    );

    groups.forEach((g) => {
      const el = document.getElementById(`group-${g.id}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [groups]);

  const scrollToGroup = (groupId: string) => {
    const el = document.getElementById(`group-${groupId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="sticky top-6 w-44 bg-white rounded-lg border border-[var(--color-border)] p-3">
      <div className="text-xs font-medium text-[var(--color-text-secondary)] mb-2 uppercase tracking-wider">
        分组导航
      </div>
      <nav className="flex flex-col gap-1">
        {groups.map((g) => {
          const isActive = activeId === g.id;
          const count = fieldCountByGroup.get(g.id) ?? 0;
          return (
            <button
              key={g.id}
              onClick={() => scrollToGroup(g.id)}
              className={`text-left px-2 py-1 text-sm rounded flex items-center justify-between transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-[var(--color-text-primary)] hover:bg-gray-50'
              }`}
            >
              <span className={isActive ? '' : 'text-[var(--color-text-secondary)]'}>
                {g.label}
              </span>
              <span className="text-xs text-[var(--color-text-disabled)]">
                {count}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
