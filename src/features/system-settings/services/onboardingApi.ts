/**
 * 入职登记 API 服务（含同 code 自动映射 · 决策⑥）
 *
 * v1.0.8 M1 数据底座 / M6 完整实现
 */

import type { ApiResponse } from '../types/field';
import { SYSTEM_FIELD_CODES } from '../types/field';
import type {
  OnboardingSubmission,
  GenerateLinkRequest,
  GenerateLinkResponse,
  ValidateTokenResponse,
  ApproveOnboardingResponse,
  OnboardingListFilter,
} from '@/features/onboarding/types/onboarding';
import {
  mockOnboardingSubmissions,
  generateId,
} from './mockData';
import { mockEmployees } from '@/services/mockData';

const delay = (ms = 300): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

let submissions = [...mockOnboardingSubmissions];

/**
 * 生成入职链接 token
 */
export const generateToken = async (
  req: GenerateLinkRequest
): Promise<ApiResponse<GenerateLinkResponse>> => {
  await delay();
  const token = generateId('tok');
  const expiresAt = new Date(
    Date.now() + req.expiresDays * 24 * 60 * 60 * 1000
  ).toISOString();
  const url = `${window.location.origin}/onboarding/${token}`;
  return {
    code: 0,
    data: { token, expiresAt, url },
  };
};

/**
 * 校验 token（用于公开页加载）
 */
export const validateToken = async (
  token: string
): Promise<ApiResponse<ValidateTokenResponse>> => {
  await delay();
  const submission = submissions.find((s) => s.token === token);
  if (!submission) {
    return {
      code: 1,
      data: { valid: false, expired: false, expiresAt: '' },
      message: '链接无效',
    };
  }
  const expired = new Date(submission.expiresAt) < new Date();
  return {
    code: 0,
    data: { valid: true, expired, expiresAt: submission.expiresAt },
  };
};

/**
 * 公开页通过 token 获取 submission（含已保存的 draft 字段值）
 */
export const getByToken = async (
  token: string
): Promise<ApiResponse<OnboardingSubmission | null>> => {
  await delay();
  const submission = submissions.find((s) => s.token === token) ?? null;
  return { code: 0, data: submission };
};

/**
 * 保存草稿（无需提交）
 */
export const saveDraft = async (
  token: string,
  values: Record<string, unknown>
): Promise<ApiResponse<OnboardingSubmission>> => {
  await delay();
  const idx = submissions.findIndex((s) => s.token === token);
  if (idx === -1) {
    // 第一次访问时，创建一个 draft submission
    const newSub: OnboardingSubmission = {
      id: generateId('ob'),
      token,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      fieldValues: values,
      status: 'draft',
      createdAt: new Date().toISOString(),
    };
    submissions = [...submissions, newSub];
    return { code: 0, data: newSub };
  }
  const updated = {
    ...submissions[idx],
    fieldValues: values,
  };
  submissions = [
    ...submissions.slice(0, idx),
    updated,
    ...submissions.slice(idx + 1),
  ];
  return { code: 0, data: updated };
};

/**
 * 提交入职表
 */
export const submit = async (
  token: string,
  values: Record<string, unknown>
): Promise<ApiResponse<OnboardingSubmission>> => {
  await delay();
  const idx = submissions.findIndex((s) => s.token === token);
  if (idx === -1) {
    return { code: 1, data: {} as OnboardingSubmission, message: '链接无效' };
  }
  const onboardingNumber = generateOnboardingNumber();
  const updated: OnboardingSubmission = {
    ...submissions[idx],
    fieldValues: values,
    status: 'submitted',
    submittedAt: new Date().toISOString(),
  };
  submissions = [
    ...submissions.slice(0, idx),
    updated,
    ...submissions.slice(idx + 1),
  ];
  return { code: 0, data: updated };
};

/**
 * HR 后台列表（支持筛选）
 */
export const list = async (
  filter?: OnboardingListFilter
): Promise<ApiResponse<OnboardingSubmission[]>> => {
  await delay();
  let data = [...submissions];
  if (filter?.status) {
    data = data.filter((s) => s.status === filter.status);
  }
  if (filter?.keyword) {
    const kw = filter.keyword.toLowerCase();
    data = data.filter((s) =>
      String(s.fieldValues.name ?? '').toLowerCase().includes(kw)
    );
  }
  // 按创建时间倒序
  data.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return { code: 0, data };
};

/**
 * 按 id 获取
 */
export const getById = async (
  id: string
): Promise<ApiResponse<OnboardingSubmission | null>> => {
  await delay();
  const sub = submissions.find((s) => s.id === id) ?? null;
  return { code: 0, data: sub };
};

/**
 * 审批通过 + 同 code 自动映射到 person（M6 核心）
 */
export const approveAndTransferToProfile = async (
  id: string
): Promise<ApiResponse<ApproveOnboardingResponse>> => {
  await delay();

  const idx = submissions.findIndex((s) => s.id === id);
  if (idx === -1) {
    return { code: 1, data: { personId: '' }, message: '提交不存在' };
  }
  const submission = submissions[idx];

  if (submission.status !== 'submitted') {
    return {
      code: 1,
      data: { personId: '' },
      message: '只能审批已提交的入职登记',
    };
  }

  // ========== 同 code 自动映射（决策⑥）==========

  // 1. 创建 person 记录
  const employeeNo = generateEmployeeNo();
  const newPerson: Record<string, unknown> = {
    id: generateId('person'),
    employee_no: employeeNo,
    name: String(submission.fieldValues.name ?? ''),
    status: 'probation', // 默认试用期
    created_at: new Date().toISOString(),
    extensions_json: {},
  };

  // 2. 遍历所有字段，按 code 映射
  for (const code of Object.keys(submission.fieldValues)) {
    const value = submission.fieldValues[code];
    if (value == null || value === '') continue;

    if (SYSTEM_FIELD_CODES.includes(code as never)) {
      // 核心字段 → person 静态列
      newPerson[code] = value;
    } else {
      // 扩展字段 → extensions_json
      (newPerson.extensions_json as Record<string, unknown>)[code] = value;
    }
  }

  // 3. 写入 employee mock（M5 完整实现时会修改 mockEmployees 持久化）
  mockEmployees.push(newPerson as never);

  // 4. 更新 submission 状态
  const updated: OnboardingSubmission = {
    ...submission,
    status: 'archived',
    approvedAt: new Date().toISOString(),
    generatedPersonId: String(newPerson.id ?? ''),
  };
  submissions = [
    ...submissions.slice(0, idx),
    updated,
    ...submissions.slice(idx + 1),
  ];

  return {
    code: 0,
    data: { personId: newPerson.id as string },
  };
};

/**
 * 驳回（必填理由）
 */
export const reject = async (
  id: string,
  reason: string
): Promise<ApiResponse<null>> => {
  await delay();
  const idx = submissions.findIndex((s) => s.id === id);
  if (idx === -1) {
    return { code: 1, data: null, message: '提交不存在' };
  }
  const updated: OnboardingSubmission = {
    ...submissions[idx],
    status: 'rejected',
    rejectReason: reason,
  };
  submissions = [
    ...submissions.slice(0, idx),
    updated,
    ...submissions.slice(idx + 1),
  ];
  return { code: 0, data: null };
};

// ============ 工具函数 ============

const generateOnboardingNumber = (): string => {
  const d = new Date();
  const dateStr = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const seq = String(submissions.length + 1).padStart(4, '0');
  return `OB-${dateStr}-${seq}`;
};

const generateEmployeeNo = (): string => {
  const d = new Date();
  const yearShort = String(d.getFullYear()).slice(-2);
  const seq = String(mockEmployees.length + 1001).padStart(4, '0');
  return `HX${yearShort}${seq}`;
};

export const onboardingApi = {
  generateToken,
  validateToken,
  getByToken,
  saveDraft,
  submit,
  list,
  getById,
  approveAndTransferToProfile,
  reject,
};

export default onboardingApi;
