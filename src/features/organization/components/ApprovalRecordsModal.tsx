import { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  X,
  History as HistoryIcon,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { ApprovalTimeline, type TimelineItem } from './timeline';
import {
  approvalRecordToTimelineItems,
  batchRecordToTimelineItems,
} from '../services/timelineAdapter';
import { getApprovalRecords } from '../services/api';
import type { ApprovalRecord, ApprovalRecordItem } from '../types';

const PAGE_SIZE = 10;

interface ApprovalRecordsModalProps {
  open: boolean;
  onClose: () => void;
}

/** 来源徽标样式映射 */
const SOURCE_BADGE: Record<
  NonNullable<ApprovalRecord['source']>,
  { label: string; className: string }
> = {
  single: { label: '单条', className: 'bg-gray-100 text-gray-600' },
  batch_import: { label: '批量导入', className: 'bg-blue-100 text-blue-700' },
  batch_adjust: { label: '批量调整', className: 'bg-purple-100 text-purple-700' },
};

export const ApprovalRecordsModal = ({ open, onClose }: ApprovalRecordsModalProps) => {
  const [records, setRecords] = useState<ApprovalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  // V1.4：选中的记录详情
  const [selectedRecord, setSelectedRecord] = useState<ApprovalRecord | null>(null);

  // 加载审批记录
  const loadRecords = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const res = await getApprovalRecords();
      if (res.code === 0 && res.data) {
        setRecords(res.data);
      }
    } catch (error) {
      console.error('加载审批记录失败', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // 打开时加载数据
  useEffect(() => {
    if (open) {
      loadRecords();
      setCurrentPage(1);
    }
  }, [open, loadRecords]);

  // 计算分页数据
  const paginatedRecords = records.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // 渲染状态 Badge
  const renderStatusBadge = (status: string) => {
    const config: Record<string, { label: string; className: string }> = {
      approved: { label: '已通过', className: 'bg-green-100 text-green-700' },
      rejected: { label: '已驳回', className: 'bg-red-100 text-red-700' },
      pending: { label: '审批中', className: 'bg-yellow-100 text-yellow-700' },
    };
    const item = config[status] || { label: status, className: '' };
    return (
      <Badge variant="neutral" className={item.className}>
        {item.label}
      </Badge>
    );
  };

  // 渲染子项状态徽标
  const renderItemStatusBadge = (status: ApprovalRecordItem['status']) => {
    const map = {
      approved: { label: '✓ 通过', className: 'text-green-700' },
      rejected: { label: '✗ 驳回', className: 'text-red-700' },
      pending: { label: '⋯ 待审', className: 'text-yellow-700' },
    } as const;
    const item = map[status];
    return <span className={`text-xs font-medium ${item.className}`}>{item.label}</span>;
  };

  // 单条记录 → 时间线
  const singleTimeline: TimelineItem[] =
    selectedRecord && (selectedRecord.source ?? 'single') === 'single'
      ? approvalRecordToTimelineItems({
          applicantName: selectedRecord.applicantName,
          approverName: selectedRecord.approverName,
          createdAt: selectedRecord.createdAt,
          approvedAt: selectedRecord.approvedAt,
          status: selectedRecord.status,
          oldQuota: selectedRecord.oldQuota,
          newQuota: selectedRecord.newQuota,
          reason: selectedRecord.changeReason,
          remark: selectedRecord.remark,
          rejectReason: selectedRecord.rejectReason,
        })
      : [];

  // 批量记录 → 时间线（提交 → 子项审批汇总 → 整体生效）
  const batchTimeline: TimelineItem[] =
    selectedRecord && (selectedRecord.source === 'batch_import' || selectedRecord.source === 'batch_adjust')
      ? batchRecordToTimelineItems(selectedRecord)
      : [];

  // 详情弹窗标题
  const detailTitle = (() => {
    if (!selectedRecord) return '审批详情';
    const source = selectedRecord.source ?? 'single';
    if (source === 'single') {
      return `审批时间线 · ${selectedRecord.departmentName} / ${selectedRecord.positionName}`;
    }
    return `审批批次详情 · ${selectedRecord.batchId ?? ''}`;
  })();

  return (
    <>
      <Modal open={open} title="审批流程" onClose={onClose} size="lg">
        <div className="flex flex-col h-[520px]">
          {/* 头部操作栏 */}
          <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border)]">
            <span className="text-sm text-[var(--color-text-secondary)]">
              共 {records.length} 条记录 · 点击行查看详情
            </span>
            <Button variant="secondary" size="sm" onClick={loadRecords}>
              <RefreshCw className="w-3.5 h-3.5 mr-1" />
              刷新
            </Button>
          </div>

          {/* 列表区域 */}
          <div className="flex-1 overflow-auto py-2">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-[var(--color-text-secondary)]">加载中...</div>
              </div>
            ) : records.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-[var(--color-text-secondary)] text-center">
                  <div className="mb-2">暂无审批记录</div>
                  <div className="text-sm">在钉钉端完成的审批将会显示在这里</div>
                </div>
              </div>
            ) : (
              <div className="border border-[var(--color-border)] rounded-lg overflow-hidden">
                {/* 表头 */}
                <div className="flex items-center h-10 px-4 bg-[var(--color-surface-bg)] border-b border-[var(--color-border)]">
                  <div className="w-[110px] text-sm font-medium text-[var(--color-text-secondary)]">
                    来源
                  </div>
                  <div className="w-[90px] text-sm font-medium text-[var(--color-text-secondary)]">
                    申请人
                  </div>
                  <div className="w-[180px] text-sm font-medium text-[var(--color-text-secondary)]">
                    部门/职位
                  </div>
                  <div className="w-[60px] text-sm font-medium text-[var(--color-text-secondary)]">
                    原→新
                  </div>
                  <div className="w-[80px] text-sm font-medium text-[var(--color-text-secondary)]">
                    审批结果
                  </div>
                  <div className="flex-1 text-sm font-medium text-[var(--color-text-secondary)]">
                    备注
                  </div>
                  <div className="w-6" />
                </div>

                {/* 数据行 */}
                {paginatedRecords.map((record) => {
                  const source = record.source ?? 'single';
                  const isBatch = source === 'batch_import' || source === 'batch_adjust';
                  const badge = SOURCE_BADGE[source];
                  return (
                    <div
                      key={record.id}
                      onClick={() => setSelectedRecord(record)}
                      className="flex items-center min-h-[48px] px-4 hover:bg-[var(--color-brand-bg)] border-b border-[var(--color-border)] last:border-b-0 cursor-pointer transition-colors group"
                    >
                      {/* 来源 + 批次号 + 项数 */}
                      <div className="w-[110px] flex items-center gap-1.5">
                        <Badge variant="neutral" className={badge.className}>
                          {badge.label}
                        </Badge>
                        {isBatch && (
                          <span className="text-[10px] text-[var(--color-text-disabled)] font-mono">
                            {record.itemCount}项
                          </span>
                        )}
                      </div>

                      {/* 申请人 */}
                      <div className="w-[90px] text-sm text-[var(--color-text-primary)]">
                        {record.applicantName}
                      </div>

                      {/* 部门/职位（单条：组合展示；批量：仅显示部门+职位列表按钮） */}
                      <div className="w-[180px] text-sm text-[var(--color-text-secondary)] truncate pr-2">
                        {isBatch ? (
                          <span className="inline-flex items-center gap-1">
                            <Layers className="w-3 h-3 text-[var(--color-brand)]" />
                            {record.positionName}
                          </span>
                        ) : (
                          <span
                            title={`${record.departmentName} / ${record.positionName}`}
                          >
                            {record.departmentName} / {record.positionName}
                          </span>
                        )}
                      </div>

                      {/* 原→新（单条显示数字变化，批量显示"—"） */}
                      <div className="w-[60px] text-sm text-[var(--color-text-primary)]">
                        {isBatch ? (
                          <span className="text-[var(--color-text-disabled)]">—</span>
                        ) : (
                          <>
                            <span>{record.oldQuota}</span>
                            <span className="mx-1 text-[var(--color-text-secondary)]">
                              →
                            </span>
                            <span className="text-[var(--color-brand)]">{record.newQuota}</span>
                          </>
                        )}
                      </div>

                      {/* 审批结果 */}
                      <div className="w-[80px]">{renderStatusBadge(record.status)}</div>

                      {/* 备注 */}
                      <div className="flex-1 text-sm text-[var(--color-text-secondary)] truncate pr-4 flex items-center justify-between">
                        <span className="truncate">
                          {record.status === 'rejected' && record.rejectReason
                            ? record.rejectReason
                            : (record.remark || '-')}
                          {isBatch && record.batchId && (
                            <span className="ml-2 text-[10px] text-[var(--color-text-disabled)] font-mono">
                              #{record.batchId}
                            </span>
                          )}
                        </span>
                        <HistoryIcon className="w-3.5 h-3.5 text-[var(--color-text-disabled)] group-hover:text-[var(--color-brand)] transition-colors flex-shrink-0 ml-2" />
                      </div>

                      {/* 占位 */}
                      <div className="w-6 flex justify-end">
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--color-text-disabled)] group-hover:text-[var(--color-brand)] transition-colors" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 分页栏 */}
          {!loading && records.length > 0 && (
            <div className="pt-3 border-t border-[var(--color-border)]">
              <Pagination
                current={currentPage}
                pageSize={PAGE_SIZE}
                total={records.length}
                onChange={setCurrentPage}
                pageSizeOptions={[10, 20, 50]}
              />
            </div>
          )}
        </div>
      </Modal>

      {/* V1.4 详情弹窗：单条 → 时间线；批量 → 子项表格 + 整体时间线 */}
      <Modal
        open={!!selectedRecord}
        title={detailTitle}
        onClose={() => setSelectedRecord(null)}
        size="lg"
      >
        {selectedRecord && (
          <div className="space-y-4">
            {/* 摘要信息（按来源切换字段） */}
            <div
              className={`grid gap-3 p-3 bg-[var(--color-surface-bg)] rounded-lg ${
                selectedRecord.source === 'batch_import' ||
                selectedRecord.source === 'batch_adjust'
                  ? 'grid-cols-4'
                  : 'grid-cols-3'
              }`}
            >
              <div>
                <div className="text-xs text-[var(--color-text-secondary)]">申请人</div>
                <div className="text-sm font-medium text-[var(--color-text-primary)] mt-0.5">
                  {selectedRecord.applicantName}
                </div>
              </div>
              {selectedRecord.source === 'batch_import' ||
              selectedRecord.source === 'batch_adjust' ? (
                <>
                  <div>
                    <div className="text-xs text-[var(--color-text-secondary)]">批次号</div>
                    <div className="text-sm font-mono mt-0.5 text-[var(--color-text-primary)]">
                      {selectedRecord.batchId}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--color-text-secondary)]">整体状态</div>
                    <div className="mt-0.5">{renderStatusBadge(selectedRecord.status)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--color-text-secondary)]">项数</div>
                    <div className="text-sm font-medium text-[var(--color-text-primary)] mt-0.5">
                      {selectedRecord.itemCount} 项
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div className="text-xs text-[var(--color-text-secondary)]">名额变化</div>
                    <div className="text-sm font-medium mt-0.5">
                      <span className="text-[var(--color-text-primary)]">
                        {selectedRecord.oldQuota}
                      </span>
                      <span className="mx-1.5 text-[var(--color-text-secondary)]">→</span>
                      <span className="text-[var(--color-brand)]">
                        {selectedRecord.newQuota}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--color-text-secondary)]">当前状态</div>
                    <div className="mt-0.5">{renderStatusBadge(selectedRecord.status)}</div>
                  </div>
                </>
              )}
            </div>

            {/* 单条：原时间线 */}
            {(selectedRecord.source ?? 'single') === 'single' && (
              <div>
                <div className="text-sm font-medium text-[var(--color-text-primary)] mb-3">
                  审批流程
                </div>
                <ApprovalTimeline items={singleTimeline} compact />
              </div>
            )}

            {/* 批量：子项表格 + 整体时间线 */}
            {(selectedRecord.source === 'batch_import' ||
              selectedRecord.source === 'batch_adjust') && (
              <>
                {/* 子项明细表格 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-medium text-[var(--color-text-primary)]">
                      子项明细（{selectedRecord.affectedItems?.length ?? 0} 项）
                    </div>
                    <div className="text-xs text-[var(--color-text-secondary)]">
                      通过 {selectedRecord.approvedCount ?? 0} · 驳回{' '}
                      {selectedRecord.rejectedCount ?? 0} · 待审{' '}
                      {selectedRecord.pendingCount ?? 0}
                    </div>
                  </div>
                  <div className="border border-[var(--color-border)] rounded-lg overflow-hidden">
                    <div className="max-h-[300px] overflow-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-[var(--color-surface-bg)] sticky top-0">
                          <tr>
                            <th className="px-3 py-2 text-left font-medium text-[var(--color-text-secondary)] w-10">
                              #
                            </th>
                            <th className="px-3 py-2 text-left font-medium text-[var(--color-text-secondary)]">
                              部门全路径
                            </th>
                            <th className="px-3 py-2 text-left font-medium text-[var(--color-text-secondary)] w-[140px]">
                              职位
                            </th>
                            <th className="px-3 py-2 text-left font-medium text-[var(--color-text-secondary)] w-[80px]">
                              类型
                            </th>
                            <th className="px-3 py-2 text-right font-medium text-[var(--color-text-secondary)] w-[90px]">
                              原→新
                            </th>
                            <th className="px-3 py-2 text-left font-medium text-[var(--color-text-secondary)] w-[80px]">
                              状态
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRecord.affectedItems?.map((item, idx) => (
                            <tr
                              key={item.id}
                              className="border-t border-[var(--color-border)] hover:bg-[var(--color-surface-bg)]"
                            >
                              <td className="px-3 py-2 text-[var(--color-text-secondary)]">
                                {idx + 1}
                              </td>
                              <td
                                className="px-3 py-2 text-[var(--color-text-primary)] truncate max-w-[280px]"
                                title={item.departmentPath}
                              >
                                {item.departmentPath}
                              </td>
                              <td className="px-3 py-2 text-[var(--color-text-secondary)]">
                                {item.positionName}
                              </td>
                              <td className="px-3 py-2 text-xs text-[var(--color-text-secondary)]">
                                {item.type === 'temp' ? (
                                  <span className="text-orange-600">临时</span>
                                ) : (
                                  <span>正式</span>
                                )}
                                {item.type === 'temp' && item.startDate && item.endDate && (
                                  <div className="text-[10px] text-[var(--color-text-disabled)] mt-0.5">
                                    {item.startDate} ~ {item.endDate}
                                  </div>
                                )}
                              </td>
                              <td className="px-3 py-2 text-right">
                                <span className="text-[var(--color-text-primary)]">
                                  {item.oldQuota}
                                </span>
                                <span className="mx-1 text-[var(--color-text-secondary)]">
                                  →
                                </span>
                                <span className="text-[var(--color-brand)] font-medium">
                                  {item.newQuota}
                                </span>
                              </td>
                              <td className="px-3 py-2">
                                {renderItemStatusBadge(item.status)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* 整体时间线（提交 → 子项审批汇总 → 整体生效） */}
                <div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)] mb-3">
                    批次审批流程
                  </div>
                  <ApprovalTimeline items={batchTimeline} compact />
                </div>
              </>
            )}

            {/* 关闭按钮 */}
            <div className="flex justify-end pt-2 border-t border-[var(--color-border)]">
              <Button variant="secondary" onClick={() => setSelectedRecord(null)}>
                <X className="w-4 h-4 mr-1" />
                关闭
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
