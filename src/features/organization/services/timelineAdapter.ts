/**
 * 审批时间线适配器
 *
 * V1.4：将 EstablishmentHistory（扁平结构）转换为 ApprovalTimeline 需要的 TimelineItem 列表。
 * - 一次历史记录可生成 1~3 个 TimelineItem（提交/审批/生效）
 * - 异常节点根据状态推断（驳回后重提、撤回等）
 */

import type { EstablishmentHistory } from '../types';
import type { TimelineItem, TimelineNodeType } from '../components/timeline/ApprovalTimeline';

const REASON_MAP: Record<string, string> = {
  business_expansion: '业务扩张',
  business_contraction: '业务收缩',
  natural_turnover: '自然流动',
  other: '其他',
};

/** 单条历史 → TimelineItem 列表 */
export function historyToTimelineItems(history: EstablishmentHistory): TimelineItem[] {
  const items: TimelineItem[] = [];

  // 1. 提交节点
  items.push({
    type: 'submit',
    operator: history.applicantName,
    timestamp: history.createdAt,
    action: `${REASON_MAP[history.reason] || history.reason} · 提交申请`,
    comment: history.remark,
    metadata: history.oldQuota !== undefined
      ? { 原名额: history.oldQuota, 申请名额: history.newQuota }
      : { 申请名额: history.newQuota },
  });

  // 2. 审批节点（仅当存在审批人时）
  if (history.approverName && history.status !== 'pending') {
    const isPass = history.status === 'approved';
    items.push({
      type: isPass ? 'approve_pass' : 'approve_reject',
      operator: history.approverName,
      timestamp: history.approvedAt || history.createdAt,
      action: isPass ? '审批通过' : '审批驳回',
      comment: isPass
        ? undefined
        : '审批意见：请参考驳回理由',
      metadata: isPass
        ? { 生效名额: history.newQuota }
        : { 原因: REASON_MAP[history.reason] || history.reason },
    });
  }

  // 3. 生效节点（仅审批通过且有时）
  if (history.status === 'approved' && history.approvedAt) {
    items.push({
      type: 'effective',
      operator: '系统',
      timestamp: history.approvedAt,
      action: '编制已生效',
      metadata: { 最终名额: history.newQuota },
    });
  }

  return items;
}

/** 多条历史 → TimelineItem 列表（按时间正序） */
export function historiesToTimelineItems(histories: EstablishmentHistory[]): TimelineItem[] {
  const items: TimelineItem[] = [];
  // 按 createdAt 升序排列
  const sorted = [...histories].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  sorted.forEach((h) => items.push(...historyToTimelineItems(h)));
  return items;
}

/**
 * 从 approvalRecords（精简版）直接构建 TimelineItem
 * （用于「审批流程」Modal 中单条记录的展示）
 */
export function approvalRecordToTimelineItems(record: {
  applicantName: string;
  approverName?: string;
  createdAt: string;
  approvedAt?: string;
  status: 'pending' | 'approved' | 'rejected';
  oldQuota: number;
  newQuota: number;
  reason: string;
  remark?: string;
  rejectReason?: string;
}): TimelineItem[] {
  const items: TimelineItem[] = [
    {
      type: 'submit',
      operator: record.applicantName,
      timestamp: record.createdAt,
      action: '提交调整申请',
      comment: record.remark,
      metadata: { 原名额: record.oldQuota, 新名额: record.newQuota },
    },
  ];

  if (record.status === 'pending') {
    items.push({
      type: 'submit',
      operator: '系统',
      timestamp: record.createdAt,
      action: '等待审批中',
    });
    return items;
  }

  // 通过/驳回
  items.push({
    type: record.status === 'approved' ? 'approve_pass' : 'approve_reject',
    operator: record.approverName || '审批人',
    timestamp: record.approvedAt || record.createdAt,
    action: record.status === 'approved' ? '审批通过' : '审批驳回',
    comment: record.status === 'rejected' ? record.rejectReason : undefined,
    metadata: record.status === 'approved' ? { 生效名额: record.newQuota } : undefined,
  });

  if (record.status === 'approved' && record.approvedAt) {
    items.push({
      type: 'effective',
      operator: '系统',
      timestamp: record.approvedAt,
      action: '编制已生效',
      metadata: { 最终名额: record.newQuota },
    });
  }

  return items;
}

/**
 * 从批量审批记录构建 TimelineItem（V1.4 新增）
 *
 * 节点序列：
 * 1. 提交节点：含批次号 + 项数
 * 2. 审批节点：根据整体状态（pending / approved / rejected）
 * 3. 生效节点：仅当全部通过时
 *
 * 注：整体状态判定在 api.ts 中已完成（任一驳回即驳回；否则按 pending/approved 区分）
 */
export function batchRecordToTimelineItems(record: {
  batchId?: string;
  applicantName: string;
  createdAt: string;
  approvedAt?: string;
  status: 'pending' | 'approved' | 'rejected';
  approverName?: string;
  rejectReason?: string;
  itemCount?: number;
  approvedCount?: number;
  rejectedCount?: number;
  pendingCount?: number;
  remark?: string;
}): TimelineItem[] {
  const items: TimelineItem[] = [
    {
      type: 'submit',
      operator: record.applicantName,
      timestamp: record.createdAt,
      action: '批量提交',
      comment: record.remark,
      metadata: {
        批次号: record.batchId ?? '-',
        总项数: record.itemCount ?? 0,
      },
    },
  ];

  if (record.status === 'pending') {
    items.push({
      type: 'submit',
      operator: '系统',
      timestamp: record.createdAt,
      action: '等待审批中',
      metadata: {
        通过: record.approvedCount ?? 0,
        驳回: record.rejectedCount ?? 0,
        待审: record.pendingCount ?? 0,
      },
    });
    return items;
  }

  // 通过 / 驳回节点
  items.push({
    type: record.status === 'approved' ? 'approve_pass' : 'approve_reject',
    operator: record.approverName || '审批人',
    timestamp: record.approvedAt || record.createdAt,
    action: record.status === 'approved' ? '批次审批通过' : '批次审批驳回',
    comment: record.status === 'rejected' ? record.rejectReason : undefined,
    metadata:
      record.status === 'approved'
        ? {
            通过: record.approvedCount ?? 0,
            驳回: record.rejectedCount ?? 0,
          }
        : {
            驳回项数: record.rejectedCount ?? 0,
          },
  });

  if (record.status === 'approved' && record.approvedAt) {
    items.push({
      type: 'effective',
      operator: '系统',
      timestamp: record.approvedAt,
      action: `${record.itemCount ?? 0} 项编制已生效`,
    });
  }

  return items;
}

/** 节点类型中文标签 */
export const NODE_TYPE_LABELS: Record<TimelineNodeType, string> = {
  submit: '提交',
  approve_pass: '通过',
  approve_reject: '驳回',
  effective: '生效',
  withdraw: '撤回',
  resubmit: '重提',
};