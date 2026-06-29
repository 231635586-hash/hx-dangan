/**
 * 入职登记相关类型定义
 *
 * v1.0.8 入职登记模块：沿用字段库 + 同 code 自动映射
 *
 * 关键决策⑥：入职表提交后，相同 code 的字段值自动复制到 person 表
 * - 核心字段 → person 静态列
 * - 扩展字段 → person.extensions_json[field_code]
 */

import type { FieldType } from '@/features/system-settings/types/field';

/**
 * 入职登记提交记录
 *
 * 包含：
 * - token（公开链接 token）
 * - fieldValues（所有字段值，含核心 + 扩展）
 * - status 状态机：draft → submitted → archived/rejected
 */
export interface OnboardingSubmission {
  id: string;
  token: string; // 公开链接 token（uuid）
  expiresAt: string; // 链接有效期（ISO 字符串）

  /** 提交时的字段快照 id（防字段库后续变更影响历史记录） */
  templateSnapshotId?: string;

  /** 所有字段值，key 为字段 code（与 field_library.code 对齐） */
  fieldValues: Record<string, unknown>;

  /** 状态机 */
  status: 'draft' | 'submitted' | 'archived' | 'rejected';

  /** 驳回理由（仅 rejected 时有值） */
  rejectReason?: string;

  submittedAt?: string;
  approvedAt?: string;

  /** 转档案后生成的 person id（仅 archived 时有值） */
  generatedPersonId?: string;

  createdAt: string;
}

/** 生成入职链接请求 */
export interface GenerateLinkRequest {
  expiresDays: 7 | 15 | 30;
}

/** 生成入职链接响应 */
export interface GenerateLinkResponse {
  token: string;
  expiresAt: string;
  url: string; // 形如 https://hx-dangan.vercel.app/onboarding/{token}
}

/** 入职表提交请求 */
export interface SubmitOnboardingRequest {
  token: string;
  fieldValues: Record<string, unknown>;
}

/** 提交后返回（包含入职编号 OB-YYYYMMDD-NNNN）*/
export interface SubmitOnboardingResponse {
  submissionId: string;
  onboardingNumber: string; // 形如 OB-20260629-0001
}

/** 审批批准后响应 */
export interface ApproveOnboardingResponse {
  personId: string; // 生成的 person id
}

/** 同 code 自动映射的输入 */
export interface TransferToProfileInput {
  submissionId: string;
}

/**
 * 入职表的过滤参数（HR 后台列表用）
 */
export interface OnboardingListFilter {
  status?: OnboardingSubmission['status'];
  keyword?: string; // 按入职编号或姓名搜索
}

/**
 * 校验 token 是否有效的响应
 */
export interface ValidateTokenResponse {
  valid: boolean;
  expired: boolean;
  expiresAt: string;
}

/**
 * Re-export：从 system-settings 共用 FieldType，避免重复导入
 */
export type { FieldType };
