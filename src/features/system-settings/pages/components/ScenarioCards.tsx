/**
 * 三大场景卡片组件（M3 字段库页 · 顶部概览）
 *
 * 钉钉式布局：横向三卡片，展示每个场景的命中字段数 + 描述
 */

import React from 'react';
import type { ScenarioStats } from '../hooks/useFieldLibraryPage';

export interface ScenarioCardsProps {
  stats: ScenarioStats;
  onSelect?: (scene: 'profile' | 'onboarding' | 'personalShow') => void;
}

export const ScenarioCards: React.FC<ScenarioCardsProps> = ({ stats, onSelect }) => {
  const cards: Array<{
    key: 'profile' | 'onboarding' | 'personalShow';
    icon: string;
    bgClass: string;
    title: string;
    desc: string;
    count: number;
  }> = [
    {
      key: 'profile',
      icon: '🟢',
      bgClass: 'bg-green-50 border-green-200',
      title: '员工档案',
      desc: '可设置哪些字段，员工在「员工档案」中可见和可修改',
      count: stats.profile,
    },
    {
      key: 'onboarding',
      icon: '🟠',
      bgClass: 'bg-orange-50 border-orange-200',
      title: '入职登记表',
      desc: '可设置哪些字段，员工在「入职登记表」中可见',
      count: stats.onboarding,
    },
    {
      key: 'personalShow',
      icon: '🔵',
      bgClass: 'bg-blue-50 border-blue-200',
      title: '个人信息展示',
      desc: '可设置哪些字段，员工之间相互可见',
      count: stats.personalShow,
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 mb-4">
      {cards.map((card) => (
        <button
          key={card.key}
          onClick={() => onSelect?.(card.key)}
          className={`text-left p-4 rounded-lg border ${card.bgClass} hover:shadow-sm transition-shadow`}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{card.icon}</span>
            <span className="font-medium text-[var(--color-text-primary)]">
              {card.title}
            </span>
            <span className="ml-auto text-xs text-[var(--color-text-secondary)]">
              {card.count} 个字段
            </span>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)]">{card.desc}</p>
        </button>
      ))}
    </div>
  );
};
