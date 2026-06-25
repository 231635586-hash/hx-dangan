import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { showToast } from '@/components/ui/Toast';
import { applyEstablishmentChange, createEstablishment } from '../services/api';
import type { EstablishmentFormData, EstablishmentType } from '../types';

interface EstablishmentApplyModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  cell: {
    establishmentId?: string;
    departmentId?: string;
    positionId?: string;
    departmentName: string;
    positionName: string;
    monthLabel: string;
    quota: number;
    occupied: number;
    remaining: number;
  };
  onClose: () => void;
  onSuccess: () => void;
}

// 原因选项
const REASON_OPTIONS = [
  { value: 'business_expansion', label: '业务扩张' },
  { value: 'business_contraction', label: '业务收缩' },
  { value: 'natural_turnover', label: '自然流动' },
  { value: 'other', label: '其他' },
];

// 编制类型选项（V1.3）
const TYPE_OPTIONS = [
  { value: 'formal', label: '正式编制' },
  { value: 'temp', label: '临时编制' },
];

const formatToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const EstablishmentApplyModal = ({
  open,
  mode,
  cell,
  onClose,
  onSuccess,
}: EstablishmentApplyModalProps) => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<EstablishmentFormData>({
    newQuota: mode === 'create' ? 0 : cell.quota,
    reason: 'business_expansion',
    remark: '',
    type: 'formal',
    startDate: '',
    endDate: '',
  });

  // 每次打开时重置 form
  useEffect(() => {
    if (open) {
      setForm({
        newQuota: mode === 'create' ? 0 : cell.quota,
        reason: 'business_expansion',
        remark: '',
        type: 'formal',
        startDate: formatToday(),
        endDate: '',
      });
    }
  }, [open, mode, cell.quota]);

  const isCreate = mode === 'create';
  const isTemp = form.type === 'temp';
  const diff = isCreate ? form.newQuota : form.newQuota - cell.quota;

  const handleSubmit = async () => {
    // 基础校验
    if (form.newQuota < 0) {
      showToast('名额不能为负数', 'error');
      return;
    }

    if (!isCreate && form.newQuota === cell.quota) {
      showToast('调整后名额与当前名额相同，请修改后提交', 'error');
      return;
    }

    if (isCreate && form.newQuota === 0) {
      showToast('请填写编制名额', 'error');
      return;
    }

    // 临时编制校验
    if (isTemp) {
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
      let res;
      if (isCreate) {
        const [year, month] = cell.monthLabel.split('年').map(s => parseInt(s.replace('月', ''), 10));
        res = await createEstablishment(
          cell.departmentId!,
          cell.positionId!,
          year,
          month,
          form.newQuota,
          form.reason,
          form.remark,
          form.type,
          isTemp ? form.startDate : undefined,
          isTemp ? form.endDate : undefined
        );
      } else {
        res = await applyEstablishmentChange(
          cell.establishmentId!,
          form.newQuota,
          form.reason,
          form.remark,
          form.type,
          isTemp ? form.startDate : undefined,
          isTemp ? form.endDate : undefined
        );
      }

      if (res.code === 0) {
        showToast(
          isCreate
            ? isTemp
              ? '临时编制创建申请提交成功，等待审批'
              : '创建申请提交成功，等待审批'
            : '调整申请提交成功，等待审批',
          'success'
        );
        onSuccess();
      } else {
        showToast(res.message || '提交失败', 'error');
      }
    } catch (error) {
      showToast('提交失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} title={isCreate ? '创建新编制' : '发起编制调整申请'} onClose={onClose} size="md">
      <div className="space-y-4">
        {/* 编制信息 */}
        <div className="p-4 bg-[var(--color-surface-bg)] rounded-lg">
          <div className="text-sm text-[var(--color-text-primary)] font-medium mb-2">
            {cell.departmentName} / {cell.positionName}
          </div>
          <div className="text-xs text-[var(--color-text-secondary)] space-y-1">
            <div>时间：{cell.monthLabel}</div>
            {isCreate ? (
              <div className="text-orange-600 mt-1">当前无编制记录，将创建新编制申请</div>
            ) : (
              <>
                <div>当前名额：{cell.quota}</div>
                <div>已占用：{cell.occupied}</div>
                <div>剩余名额：{cell.remaining}</div>
              </>
            )}
          </div>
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
                onClick={() => setForm({ ...form, type: opt.value as EstablishmentType })}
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
          {isTemp && (
            <div className="text-xs text-orange-600 mt-1">
              临时编制有明确的生效起止日期，到期后自动失效
            </div>
          )}
        </div>

        {/* 临时编制起止日期（V1.3 新增，仅 type=temp 显示） */}
        {isTemp && (
          <div className="grid grid-cols-2 gap-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <div>
              <label className="block text-xs font-medium text-[var(--color-text-primary)] mb-1">
                生效开始日期 <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={form.startDate || ''}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--color-text-primary)] mb-1">
                失效日期 <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={form.endDate || ''}
                min={form.startDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* 编制名额 */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">
            {isCreate ? '编制名额' : '调整后名额'} <span className="text-red-500">*</span>
          </label>
          <Input
            type="number"
            min={0}
            value={form.newQuota}
            onChange={(e) => setForm({ ...form, newQuota: Number(e.target.value) })}
            placeholder={isCreate ? '请输入编制名额' : ''}
          />
          {!isCreate && diff !== 0 && (
            <div className="text-xs mt-1">
              {diff > 0 ? (
                <span className="text-green-600">+{diff} 名额增加</span>
              ) : (
                <span className="text-red-600">{diff} 名额减少</span>
              )}
            </div>
          )}
        </div>

        {/* 调整原因 */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">
            调整原因 <span className="text-red-500">*</span>
          </label>
          <Select
            options={REASON_OPTIONS}
            value={form.reason}
            onChange={(e) =>
              setForm({
                ...form,
                reason: e.target.value as EstablishmentFormData['reason'],
              })
            }
          />
        </div>

        {/* 调整说明 */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">
            调整说明
          </label>
          <textarea
            value={form.remark || ''}
            onChange={(e) => setForm({ ...form, remark: e.target.value })}
            placeholder="请输入调整说明..."
            rows={3}
            className="w-full px-3 py-2 border border-[var(--color-border)] rounded-lg text-sm resize-none"
          />
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            提交申请
          </Button>
        </div>
      </div>
    </Modal>
  );
};