import { useState, useEffect, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { showToast } from '@/components/ui/Toast';
import { getPositions, createEstablishment } from '../services/api';
import type { Position, EstablishmentType } from '../types';

interface EstablishmentCreateModalProps {
  open: boolean;
  departmentId: string;
  departmentName: string;
  onClose: () => void;
  onSuccess: () => void;
  currentYear: number;
}

const TYPE_OPTIONS = [
  { value: 'formal', label: '正式编制' },
  { value: 'temp', label: '临时编制' },
];

// V1.4 原因枚举（与批量导入 / 调整申请保持一致）
type Reason = 'business_expansion' | 'business_contraction' | 'natural_turnover' | 'other';

/**
 * 将用户输入的「调整原因」文本智能映射到枚举值，
 * 以保证 API 入参的类型一致性，同时允许用户自由表达业务背景。
 */
function mapReasonText(text: string): Reason {
  const t = text?.trim() ?? '';
  if (/扩张|增加|新增|扩编|增长/.test(t)) return 'business_expansion';
  if (/收缩|减少|缩编|削减|精简/.test(t)) return 'business_contraction';
  if (/流动|离职|入职|转岗|自然/.test(t)) return 'natural_turnover';
  return 'other';
}

const formatToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatEndOfYear = (year: number) => `${year}-12-31`;

export const EstablishmentCreateModal = ({
  open,
  departmentId,
  departmentName,
  onClose,
  onSuccess,
  currentYear,
}: EstablishmentCreateModalProps) => {
  const [loading, setLoading] = useState(false);
  const [positions, setPositions] = useState<Position[]>([]);
  const [positionSearch, setPositionSearch] = useState('');
  const [form, setForm] = useState({
    positionId: '',
    year: currentYear,
    month: new Date().getMonth() + 1,
    quota: 0,
    type: 'formal' as EstablishmentType,
    startDate: formatToday(),
    endDate: '',
    // V1.4 补齐：与批量导入字段对齐
    reason: '业务扩张',
    remark: '',
  });

  // 加载所有职位
  useEffect(() => {
    if (open) {
      const loadPositions = async () => {
        const res = await getPositions();
        if (res.code === 0 && res.data) {
          setPositions(res.data);
        }
      };
      loadPositions();
    }
  }, [open]);

  // 过滤职位（模糊搜索）
  const filteredPositions = useMemo(() => {
    if (!positionSearch.trim()) {
      return positions;
    }
    const keyword = positionSearch.toLowerCase();
    return positions.filter((p) => p.name.toLowerCase().includes(keyword));
  }, [positions, positionSearch]);

  const handleSubmit = async () => {
    if (!form.positionId) {
      showToast('请选择职位', 'info');
      return;
    }
    if (form.quota < 1) {
      showToast('编制名额必须至少为1', 'info');
      return;
    }

    // 临时编制校验
    if (form.type === 'temp') {
      if (!form.startDate || !form.endDate) {
        showToast('临时编制必须填写起止日期', 'error');
        return;
      }
      if (form.endDate < form.startDate) {
        showToast('失效日期必须晚于生效开始日期', 'error');
        return;
      }
    }

    setLoading(true);
    try {
      // V1.4：智能映射 + 把用户原始输入作为备注一并提交
      const mappedReason = mapReasonText(form.reason);
      const mergedRemark = form.reason
        ? form.remark
          ? `${form.reason}；${form.remark}`
          : form.reason
        : form.remark || (form.type === 'temp' ? '新增临时编制' : '新增编制');

      const res = await createEstablishment(
        departmentId,
        form.positionId,
        form.year,
        form.month,
        form.quota,
        mappedReason,
        mergedRemark,
        form.type,
        form.type === 'temp' ? form.startDate : undefined,
        form.type === 'temp' ? form.endDate : undefined
      );

      if (res.code === 0) {
        showToast(
          form.type === 'temp' ? '临时编制创建申请提交成功，等待审批' : '创建成功，等待审批',
          'success'
        );
        onSuccess();
      } else {
        showToast(res.message || '创建失败', 'error');
      }
    } catch (error) {
      showToast('创建失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 关闭时重置表单
  const handleClose = () => {
    setPositionSearch('');
    setForm({
      positionId: '',
      year: currentYear,
      month: new Date().getMonth() + 1,
      quota: 0,
      type: 'formal',
      startDate: formatToday(),
      endDate: '',
      reason: '业务扩张',
      remark: '',
    });
    onClose();
  };

  // 类型切换时，若选了 temp 但 endDate 为空，自动给一个默认值（当前年份末）
  const handleTypeChange = (newType: EstablishmentType) => {
    setForm((prev) => ({
      ...prev,
      type: newType,
      endDate: newType === 'temp' && !prev.endDate ? formatEndOfYear(prev.year) : prev.endDate,
    }));
  };

  return (
    <Modal open={open} title="新增编制" onClose={handleClose} size="md">
      <div className="space-y-4">
        {/* 部门（只读） */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">
            部门
          </label>
          <div className="px-3 py-2 border border-[var(--color-border)] rounded-lg text-sm bg-[var(--color-surface-bg)] text-[var(--color-text-secondary)]">
            {departmentName}
          </div>
        </div>

        {/* 职位选择（V1.4 优化：默认隐藏下拉，输入后才显示） */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">
            职位 <span className="text-red-500">*</span>
          </label>
          <Input
            placeholder="输入关键字搜索职位..."
            value={positionSearch}
            onChange={(e) => {
              setPositionSearch(e.target.value);
              // 用户重新编辑时清空已选项，强制重新匹配
              if (form.positionId) {
                setForm((prev) => ({ ...prev, positionId: '' }));
              }
            }}
          />
          {/* V1.4：仅在用户已输入关键字时才展示下拉候选 */}
          {positionSearch.trim().length > 0 && (
            <div className="mt-1 max-h-48 overflow-y-auto border border-[var(--color-border)] rounded-lg">
              {filteredPositions.length === 0 ? (
                <div className="px-4 py-3 text-sm text-[var(--color-text-secondary)] text-center">
                  没有搜索到「{positionSearch}」匹配的职位
                </div>
              ) : (
                filteredPositions.map((pos) => (
                  <div
                    key={pos.id}
                    onClick={() => {
                      setForm((prev) => ({ ...prev, positionId: pos.id }));
                      setPositionSearch(pos.name);
                    }}
                    className={`px-4 py-2 text-sm cursor-pointer hover:bg-[var(--color-surface-bg)] ${
                      form.positionId === pos.id
                        ? 'bg-[var(--color-brand-bg)] text-[var(--color-brand)]'
                        : 'text-[var(--color-text-primary)]'
                    }`}
                  >
                    {pos.name}
                  </div>
                ))
              )}
            </div>
          )}
          {/* 已选中的职位提示（输入框清空后仍可见） */}
          {form.positionId && positionSearch.trim().length === 0 && (
            <div className="mt-1 px-3 py-1.5 text-xs text-[var(--color-brand)] bg-[var(--color-brand-bg)] rounded inline-flex items-center gap-1.5">
              已选：{positions.find((p) => p.id === form.positionId)?.name}
              <button
                type="button"
                onClick={() => {
                  setForm((prev) => ({ ...prev, positionId: '' }));
                  setPositionSearch('');
                }}
                className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] ml-1"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* 编制类型（V1.3 新增） */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
            编制类型 <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            {TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleTypeChange(opt.value as EstablishmentType)}
                className={`flex-1 px-3 py-2 rounded-lg border text-sm transition-colors ${
                  form.type === opt.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-[var(--color-border)] bg-white text-[var(--color-text-primary)] hover:bg-gray-50'
                }`}
              >
                {opt.label}
                {opt.value === 'temp' && (
                  <span className="ml-1 text-xs text-orange-500">（有期限）</span>
                )}
              </button>
            ))}
          </div>
          {form.type === 'temp' && (
            <div className="text-xs text-orange-600 mt-1">
              临时编制有明确的生效起止日期，到期后自动失效
            </div>
          )}
        </div>

        {/* 时间选择 */}
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">年份</label>
            <Select
              options={Array.from({ length: 11 }, (_, i) => ({
                value: String(currentYear - 5 + i),
                label: `${currentYear - 5 + i}年`,
              }))}
              value={String(form.year)}
              onChange={(e) => setForm((prev) => ({ ...prev, year: Number(e.target.value) }))}
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">月份</label>
            <Select
              options={Array.from({ length: 12 }, (_, i) => ({
                value: String(i + 1),
                label: `${i + 1}月`,
              }))}
              value={String(form.month)}
              onChange={(e) => setForm((prev) => ({ ...prev, month: Number(e.target.value) }))}
            />
          </div>
        </div>

        {/* 临时编制起止日期（V1.3 新增） */}
        {form.type === 'temp' && (
          <div className="grid grid-cols-2 gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <div>
              <label className="block text-xs font-medium text-[var(--color-text-primary)] mb-1">
                生效开始日期 <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--color-text-primary)] mb-1">
                失效日期 <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={form.endDate}
                min={form.startDate}
                onChange={(e) => setForm((prev) => ({ ...prev, endDate: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* 编制名额 */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">
            编制名额 <span className="text-red-500">*</span>
          </label>
          <Input
            type="number"
            min={1}
            value={form.quota || ''}
            onChange={(e) => setForm((prev) => ({ ...prev, quota: Number(e.target.value) || 0 }))}
            placeholder="请输入编制名额"
          />
        </div>

        {/* 调整原因（V1.4 新增·与批量导入字段对齐，放在编制名额下方） */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">
            调整原因 <span className="text-red-500">*</span>
          </label>
          <Input
            value={form.reason}
            onChange={(e) => setForm((prev) => ({ ...prev, reason: e.target.value }))}
            placeholder="如：业务扩张需新增前端工程师，或描述具体业务背景"
          />
          <div className="text-xs text-[var(--color-text-secondary)] mt-1">
            将根据关键词自动归类为：业务扩张 / 业务收缩 / 自然流动 / 其他
          </div>
        </div>

        {/* 调整说明（V1.4 新增·与批量导入字段对齐，放在编制名额下方） */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">
            调整说明
          </label>
          <textarea
            value={form.remark}
            onChange={(e) => setForm((prev) => ({ ...prev, remark: e.target.value }))}
            placeholder="可选：补充业务上下文、HRBP 备注、审批关注点等"
            rows={2}
            className="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg text-sm resize-none"
          />
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={handleClose}>
            取消
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            创建申请
          </Button>
        </div>
      </div>
    </Modal>
  );
};