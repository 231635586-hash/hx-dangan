import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Pagination, Button, Badge, Modal, ToastContainer, useToast } from '@/components/ui';
import { useReportWorkStore } from '../store';
import { fetchSupplementList, approveSupplement, rejectSupplement } from '../services/api';
import type { SupplementApplication, SupplementStatus } from '@/types';
import { EyeIcon, RefreshCw, CheckIcon, XIcon } from 'lucide-react';

export function ApproveListPage() {
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();
  const {
    supplementList,
    supplementLoading,
    supplementPagination,
    setSupplementList,
    setSupplementLoading,
    setSupplementPagination,
  } = useReportWorkStore();

  const [activeTab, setActiveTab] = useState<SupplementStatus | ''>('待审批');
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<SupplementApplication | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setSupplementLoading(true);
    try {
      const result = await fetchSupplementList({
        page: supplementPagination.page,
        pageSize: supplementPagination.pageSize,
        filters: { status: activeTab },
      });
      setSupplementList(result.list);
      setSupplementPagination({ total: result.total });
    } finally {
      setSupplementLoading(false);
    }
  }, [activeTab, supplementPagination.page, supplementPagination.pageSize, setSupplementList, setSupplementLoading, setSupplementPagination]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTabChange = (tab: SupplementStatus | '') => {
    setActiveTab(tab);
    setSupplementPagination({ page: 1 });
  };

  const handlePageChange = (page: number) => {
    setSupplementPagination({ page });
  };

  const handlePageSizeChange = (size: number) => {
    setSupplementPagination({ pageSize: size, page: 1 });
  };

  const handleApprove = async () => {
    if (!selectedRecord) return;
    setLoading(true);
    try {
      const success = await approveSupplement(selectedRecord.id);
      if (success) {
        addToast('审批通过成功', 'success');
        setShowApproveModal(false);
        setSelectedRecord(null);
        loadData();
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
    if (!selectedRecord) return;
    setLoading(true);
    try {
      const success = await rejectSupplement(selectedRecord.id, rejectReason);
      if (success) {
        addToast('审批驳回成功', 'success');
        setShowRejectModal(false);
        setSelectedRecord(null);
        setRejectReason('');
        loadData();
      }
    } finally {
      setLoading(false);
    }
  };

  const openApproveModal = (record: SupplementApplication, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedRecord(record);
    setShowApproveModal(true);
  };

  const openRejectModal = (record: SupplementApplication, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedRecord(record);
    setShowRejectModal(true);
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

  const columns = [
    {
      key: 'employeeName',
      title: '申请人',
      width: 120,
      render: (row: SupplementApplication) => (
        <div>
          <div className="font-medium">{row.employeeName}</div>
          <div className="text-xs text-[var(--color-text-secondary)]">{row.departmentName}</div>
        </div>
      ),
    },
    {
      key: 'supplementDate',
      title: '补报日期',
      width: 120,
    },
    {
      key: 'shiftType',
      title: '申请班次',
      width: 100,
    },
    {
      key: 'reportPoint',
      title: '报工点',
      width: 120,
    },
    {
      key: 'approverName',
      title: '审批班长',
      width: 120,
    },
    {
      key: 'applyTime',
      title: '申请时间',
      width: 160,
    },
    {
      key: 'status',
      title: '状态',
      width: 100,
      render: (row: SupplementApplication) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      title: '操作',
      width: 200,
      render: (row: SupplementApplication) => (
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<EyeIcon className="w-4 h-4" />}
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/report-work/approve/${row.id}`);
            }}
          >
            查看
          </Button>
          {row.status === '待审批' && (
            <>
              <Button
                variant="secondary"
                size="sm"
                icon={<CheckIcon className="w-4 h-4" />}
                onClick={(e) => openApproveModal(row, e)}
              >
                通过
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<XIcon className="w-4 h-4" />}
                onClick={(e) => openRejectModal(row, e)}
              >
                驳回
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const tabs = [
    { key: '待审批', label: '待审批' },
    { key: '已通过', label: '已通过' },
    { key: '已驳回', label: '已驳回' },
  ] as const;

  return (
    <div className="h-full flex flex-col">
      {/* 页面头部 */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface-card)]">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">审批管理</h1>
          <span className="text-sm text-[var(--color-text-secondary)]">
            共 {supplementPagination.total} 条记录
          </span>
        </div>
        <Button variant="secondary" size="sm" icon={<RefreshCw className="w-4 h-4" />} onClick={loadData}>
          刷新
        </Button>
      </div>

      {/* Tab切换 */}
      <div className="px-6 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface-bg)]">
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key as SupplementStatus)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === tab.key
                  ? 'bg-[var(--color-brand)] text-white'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-card)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 数据表格 */}
      <div className="flex-1 overflow-auto p-6">
        <Table
          columns={columns}
          data={supplementList}
          rowKey="id"
          onRowClick={(row) => navigate(`/report-work/approve/${row.id}`)}
          loading={supplementLoading}
          emptyText="暂无待审批申请"
        />
      </div>

      {/* 分页栏 */}
      <div className="px-6 py-3 border-t border-[var(--color-border)] bg-[var(--color-surface-card)]">
        <Pagination
          current={supplementPagination.page}
          pageSize={supplementPagination.pageSize}
          total={supplementPagination.total}
          onChange={handlePageChange}
          pageSizeOptions={[10, 20, 50, 100]}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      {/* 通过确认弹窗 */}
      <Modal
        open={showApproveModal}
        title="确认通过"
        onClose={() => {
          setShowApproveModal(false);
          setSelectedRecord(null);
        }}
      >
        <div className="py-4">
          <p className="text-[var(--color-text-primary)]">
            确认通过申请人 <span className="font-medium">{selectedRecord?.employeeName}</span> 的补报申请？
          </p>
          <p className="text-sm text-[var(--color-text-secondary)] mt-2">
            补报日期：{selectedRecord?.supplementDate} | 班次：{selectedRecord?.shiftType}
          </p>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => {
            setShowApproveModal(false);
            setSelectedRecord(null);
          }}>
            取消
          </Button>
          <Button variant="primary" onClick={handleApprove} loading={loading}>
            确认通过
          </Button>
        </div>
      </Modal>

      {/* 驳回确认弹窗 */}
      <Modal
        open={showRejectModal}
        title="确认驳回"
        onClose={() => {
          setShowRejectModal(false);
          setSelectedRecord(null);
          setRejectReason('');
        }}
      >
        <div className="py-4">
          <p className="text-[var(--color-text-primary)]">
            确认驳回申请人 <span className="font-medium">{selectedRecord?.employeeName}</span> 的补报申请？
          </p>
          <p className="text-sm text-[var(--color-text-secondary)] mt-2 mb-4">
            补报日期：{selectedRecord?.supplementDate} | 班次：{selectedRecord?.shiftType}
          </p>
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              驳回原因 <span className="text-[var(--color-status-danger)]">*</span>
            </label>
            <textarea
              className="w-full px-3 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-surface-bg)] text-[var(--color-text-primary)] resize-none"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入驳回原因"
            />
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => {
            setShowRejectModal(false);
            setSelectedRecord(null);
            setRejectReason('');
          }}>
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
