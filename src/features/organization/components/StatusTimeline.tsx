import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { Establishment, TempEstablishmentStatus } from '../types';

interface StatusTimelineProps {
  establishment: Establishment;
}

/**
 * 临时编制生命周期时间轴（F12）
 * - pending → active → expired 三态流转可视化
 * - 仅当 type='temp' 时有意义
 */
export const StatusTimeline = ({ establishment }: StatusTimelineProps) => {
  if (establishment.type !== 'temp') {
    return (
      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600">
        ℹ️ 正式编制无生命周期，永久生效
      </div>
    );
  }

  const startDate = establishment.startDate;
  const endDate = establishment.endDate;
  const currentStatus = establishment.tempStatus || 'active';

  if (!startDate || !endDate) {
    return (
      <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
        ⚠️ 临时编制数据异常：缺少起止日期
      </div>
    );
  }

  // 计算各阶段时间点
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startD = new Date(startDate);
  const endD = new Date(endDate);
  endD.setHours(23, 59, 59, 999); // 失效日设为当天结束

  const totalDuration = endD.getTime() - startD.getTime();
  const elapsed = Math.max(0, today.getTime() - startD.getTime());
  const progressPercent = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));

  // 三个阶段定义
  const stages: Array<{
    key: TempEstablishmentStatus;
    label: string;
    icon: React.ReactNode;
    description: string;
    dateRange: string;
  }> = [
    {
      key: 'pending',
      label: '待生效',
      icon: <Clock className="w-4 h-4" />,
      description: '已审批通过，等待到达生效日期',
      dateRange: `审批通过 → ${startDate}`,
    },
    {
      key: 'active',
      label: '生效中',
      icon: <CheckCircle2 className="w-4 h-4" />,
      description: '编制正常生效，可用于招聘/调岗',
      dateRange: `${startDate} ~ ${endDate}`,
    },
    {
      key: 'expired',
      label: '已失效',
      icon: <XCircle className="w-4 h-4" />,
      description: '编制自动失效，不可再用',
      dateRange: `${endDate} 之后`,
    },
  ];

  // 判断当前阶段索引
  const currentStageIdx = stages.findIndex((s) => s.key === currentStatus);

  return (
    <div className="space-y-3">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-[var(--color-text-primary)]">
          📅 临时编制生命周期
        </div>
        <div className="text-xs text-[var(--color-text-secondary)]">
          {startDate} ~ {endDate}
        </div>
      </div>

      {/* 进度条 */}
      <div className="relative">
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              currentStatus === 'expired' ? 'bg-gray-400' : 'bg-emerald-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-[var(--color-text-secondary)] mt-1">
          <span>生效: {startDate}</span>
          <span>{progressPercent.toFixed(0)}%</span>
          <span>失效: {endDate}</span>
        </div>
      </div>

      {/* 时间轴节点 */}
      <div className="space-y-2">
        {stages.map((stage, idx) => {
          const isCurrent = idx === currentStageIdx;
          const isPast = idx < currentStageIdx;

          return (
            <div
              key={stage.key}
              className={`flex items-start gap-3 p-2 rounded-lg border ${
                isCurrent
                  ? stage.key === 'active'
                    ? 'bg-emerald-50 border-emerald-300'
                    : stage.key === 'pending'
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-red-50 border-red-300'
                  : isPast
                  ? 'bg-gray-50 border-gray-200 opacity-60'
                  : 'bg-white border-gray-200 opacity-50'
              }`}
            >
              {/* 图标 */}
              <div
                className={`flex-shrink-0 mt-0.5 ${
                  isCurrent
                    ? stage.key === 'active'
                      ? 'text-emerald-600'
                      : stage.key === 'pending'
                      ? 'text-amber-600'
                      : 'text-red-600'
                    : isPast
                    ? 'text-gray-400'
                    : 'text-gray-300'
                }`}
              >
                {stage.icon}
              </div>

              {/* 文字 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div
                    className={`text-xs font-medium ${
                      isCurrent
                        ? 'text-[var(--color-text-primary)]'
                        : 'text-[var(--color-text-secondary)]'
                    }`}
                  >
                    {idx + 1}. {stage.label}
                    {isCurrent && (
                      <span className="ml-2 px-1.5 py-0.5 text-[9px] bg-blue-500 text-white rounded">
                        当前
                      </span>
                    )}
                    {isPast && (
                      <span className="ml-2 px-1.5 py-0.5 text-[9px] bg-gray-400 text-white rounded">
                        已完成
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-[10px] text-[var(--color-text-secondary)] mt-0.5">
                  {stage.dateRange}
                </div>
                <div className="text-[10px] text-[var(--color-text-secondary)] mt-0.5">
                  {stage.description}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 关键时间统计 */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
        <div className="text-center">
          <div className="text-[10px] text-[var(--color-text-secondary)]">总时长</div>
          <div className="text-sm font-semibold text-[var(--color-text-primary)]">
            {Math.ceil(totalDuration / (24 * 60 * 60 * 1000))} 天
          </div>
        </div>
        <div className="text-center">
          <div className="text-[10px] text-[var(--color-text-secondary)]">已过</div>
          <div className="text-sm font-semibold text-blue-600">
            {Math.ceil(elapsed / (24 * 60 * 60 * 1000))} 天
          </div>
        </div>
        <div className="text-center">
          <div className="text-[10px] text-[var(--color-text-secondary)]">
            {currentStatus === 'expired' ? '已超期' : '剩余'}
          </div>
          <div
            className={`text-sm font-semibold ${
              currentStatus === 'expired'
                ? 'text-gray-500'
                : Math.ceil((endD.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)) <= 14
                ? 'text-amber-600'
                : 'text-emerald-600'
            }`}
          >
            {currentStatus === 'expired'
              ? `${Math.ceil((today.getTime() - endD.getTime()) / (24 * 60 * 60 * 1000))} 天`
              : `${Math.ceil((endD.getTime() - today.getTime()) / (24 * 60 * 60 * 1000))} 天`}
          </div>
        </div>
      </div>
    </div>
  );
};