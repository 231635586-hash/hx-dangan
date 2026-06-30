/**
 * 场景卡片组件（M3 字段库页 · 顶部概览）
 *
 * v1.0.8: 3 张卡（员工档案 / 入职登记表 / 个人信息展示）
 * v3.7.3: 加 2 张面试登记表卡（O 职级 / M+P 职级），共 5 张分两行布局
 *
 * 布局：上排 3 张档案场景 + 下排 2 张面试场景
 *   - PC 端：上排 grid-cols-3 / 下排 grid-cols-2
 *   - 窄屏：自动堆叠
 */

import React from 'react';
import type { ScenarioStats } from '../hooks/useFieldLibraryPage';

export interface ScenarioCardsProps {
  stats: ScenarioStats;
  onSelect?: (
    scene: 'profile' | 'onboarding' | 'personalShow' | 'interviewO' | 'interviewMP'
  ) => void;
}

export const ScenarioCards: React.FC<ScenarioCardsProps> = ({ stats, onSelect }) => {
  /** 上排：档案场景（3 张）*/
  const archiveCards: Array<{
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

  /** 下排：面试场景（2 张 v3.7.3 新增）*/
  const interviewCards: Array<{
    key: 'interviewO' | 'interviewMP';
    icon: string;
    bgClass: string;
    title: string;
    desc: string;
    count: number;
  }> = [
    {
      key: 'interviewO',
      icon: '🟣',
      bgClass: 'bg-purple-50 border-purple-200',
      title: '面试登记表 - O 职级',
      desc: '可设置哪些字段，O 职级（普工/操作工）候选人在面试登记时填写',
      count: stats.interviewO,
    },
    {
      key: 'interviewMP',
      icon: '🩷',
      bgClass: 'bg-pink-50 border-pink-200',
      title: '面试登记表 - M/P 职级',
      desc: '可设置哪些字段，M/P 职级（管理岗/专业岗）候选人在面试登记时填写',
      count: stats.interviewMP,
    },
  ];

  return (
    <div className="space-y-3 mb-4">
      {/* 上排：档案场景（3 列） */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {archiveCards.map((card) => (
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

      {/* 下排：面试场景（2 列 · v3.7.3 新增） */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {interviewCards.map((card) => (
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
    </div>
  );
};