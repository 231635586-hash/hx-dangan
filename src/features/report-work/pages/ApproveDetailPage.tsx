import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardBody, Button, Badge, Modal, ToastContainer, useToast } from '@/components/ui';
import { useReportWorkStore } from '../store';
import { fetchSupplementById, approveSupplement, rejectSupplement } from '../services/api';
import type { SupplementStatus } from '@/types';
import { ArrowLeftIcon, CheckIcon, XIcon, AlertCircleIcon } from 'lucide-react';

export function ApproveDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();

  const { currentSupplement, setCurrentSupplement } = useReportWorkStore();

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchSupplementById(id).then((data) => {
        if (data) {
          setCurrentSupplement(data);
        }
      });
    }
  }, [id, setCurrentSupplement]);

  const handleBack = () => {
    navigate('/report-work/approve');
  };

  const handleApprove = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const success = await approveSupplement(id);
      if (success) {
        addToast('审批通过成功', 'success');
        navigate('/report-work/approve');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      addToast('请填写驳回原因', 'info');
      return;
    }
    if (!id) return;

    setLoading(true);
    try {
      const success = await rejectSupplement(id, rejectReason);
      if (success) {
        addToast('审批驳回成功', 'success');
        setShowRejectModal(false);
        navigate('/report-work/approve');
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: SupplementStatus) => {
    switch (status) {
      case '待审批':
        return <Badge variant="warning">待审批</Badge>;
      case '已通过':
        return <Badge variant="success">已通过</Badge>;
      case '已驳回':
        return <Badge variant="danger">已驳回</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  if (!currentSupplement) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[var(--color-text-secondary)]">加载中...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* 页面头部 */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface-card)]">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" icon={<ArrowLeftIcon className="w-4 h-4" />} onClick={handleBack}>
            返回
          </Button>
          <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">审批详情</h1>
        </div>
        <Badge variant={currentSupplement.status === '待审批' ? 'warning' : currentSupplement.status === '已通过' ? 'success' : 'danger'}>
          {currentSupplement.status}
        </Badge>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-auto p-6">
        {/* 申请人信息 */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-full bg-[var(--color-brand-light)] text-[var(--color-brand)] flex items-center justify-center text-lg font-semibold">
            {currentSupplement.employeeName.charAt(0)}
          </div>
          <div>
            <div className="font-medium text-lg text-[var(--color-text-primary)]">{currentSupplement.employeeName}</div>
            <div className="text-sm text-[var(--color-text-secondary)]">
              工号：{currentSupplement.employeeId} · {currentSupplement.departmentName}
            </div>
          </div>
        </div>

        {/* 信息表格 */}
        <Card className="mb-6">
          <CardBody className="p-0">
            <table className="w-full">
              <tbody>
                <tr className="border-b border-[var(--color-border)]">
                  <td className="px-4 py-3 text-sm text-[var(--color-text-secondary)] w-32">补报日期</td>
                  <td className="px-4 py-3 text-sm text-[var(--color-text-primary)]">{currentSupplement.supplementDate}</td>
                </tr>
                <tr className="border-b border-[var(--color-border)]">
                  <td className="px-4 py-3 text-sm text-[var(--color-text-secondary)]">申请班次</td>
                  <td className="px-4 py-3 text-sm text-[var(--color-text-primary)]">{currentSupplement.shiftType}</td>
                </tr>
                <tr className="border-b border-[var(--color-border)]">
                  <td className="px-4 py-3 text-sm text-[var(--color-text-secondary)]">报工点</td>
                  <td className="px-4 py-3 text-sm text-[var(--color-text-primary)]">{currentSupplement.reportPoint}</td>
                </tr>
                <tr className="border-b border-[var(--color-border)]">
                  <td className="px-4 py-3 text-sm text-[var(--color-text-secondary)]">审批班长</td>
                  <td className="px-4 py-3 text-sm text-[var(--color-text-primary)]">{currentSupplement.approverName}</td>
                </tr>
                <tr className="border-b border-[var(--color-border)]">
                  <td className="px-4 py-3 text-sm text-[var(--color-text-secondary)]">申请时间</td>
                  <td className="px-4 py-3 text-sm text-[var(--color-text-primary)]">{currentSupplement.applyTime}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm text-[var(--color-text-secondary)]">状态</td>
                  <td className="px-4 py-3">{getStatusBadge(currentSupplement.status)}</td>
                </tr>
              </tbody>
            </table>
          </CardBody>
        </Card>

        {/* 补报原因 */}
        {currentSupplement.reason && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>补报原因</CardTitle>
            </CardHeader>
            <CardBody>
              <p className="text-sm text-[var(--color-text-primary)]">{currentSupplement.reason}</p>
            </CardBody>
          </Card>
        )}

        {/* 驳回原因 */}
        {currentSupplement.status === '已驳回' && currentSupplement.rejectReason && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-[var(--color-status-danger)]">驳回原因</CardTitle>
            </CardHeader>
            <CardBody>
              <div className="flex items-center gap-2">
                <AlertCircleIcon className="w-4 h-4 text-[var(--color-status-danger)]" />
                <p className="text-sm text-[var(--color-status-danger)]">{currentSupplement.rejectReason}</p>
              </div>
            </CardBody>
          </Card>
        )}

        {/* 审批操作区 - 仅待审批状态显示 */}
        {currentSupplement.status === '待审批' && (
          <Card>
            <CardBody>
              <div className="flex items-center justify-between">
                <div className="text-sm text-[var(--color-text-secondary)]">
                  请确认以上信息，选择审批操作
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="danger"
                    size="sm"
                    icon={<XIcon className="w-4 h-4" />}
                    onClick={() => setShowRejectModal(true)}
                    disabled={loading}
                  >
                    驳回
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<CheckIcon className="w-4 h-4" />}
                    onClick={handleApprove}
                    loading={loading}
                    disabled={loading}
                  >
                    通过
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        )}
      </div>

      {/* 驳回原因弹窗 */}
      <Modal
        open={showRejectModal}
        title="确认驳回"
        onClose={() => setShowRejectModal(false)}
      >
        <div className="mb-4">
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            驳回原因 <span className="text-[var(--color-status-danger)]">*</span>
          </label>
          <textarea
            className="w-full px-3 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-surface-bg)] text-[var(--color-text-primary)] resize-none"
            rows={4}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="请输入驳回原因"
          />
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setShowRejectModal(false)}>
            取消
          </Button>
          <Button variant="danger" onClick={handleReject} loading={loading}>
            确认驳回
          </Button>
        </div>
      </Modal>

      {/* Toast 提示 */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
