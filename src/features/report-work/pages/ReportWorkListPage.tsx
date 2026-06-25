import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Pagination, Button, Input, Select, Badge, SearchInput } from '@/components/ui';
import { useReportWorkStore } from '../store';
import { fetchReportList } from '../services/api';
import type { ReportRecord, ReportStatus } from '@/types';
import { DownloadIcon, RefreshCw, EyeIcon } from 'lucide-react';

export function ReportWorkListPage() {
  const navigate = useNavigate();
  const {
    reportList,
    reportLoading,
    reportFilters,
    reportPagination,
    setReportList,
    setReportLoading,
    setReportFilters,
    setReportPagination,
  } = useReportWorkStore();

  // 日期范围状态（独立管理）
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: '',
    end: '',
  });

  const loadData = useCallback(async () => {
    setReportLoading(true);
    try {
      const result = await fetchReportList({
        page: reportPagination.page,
        pageSize: reportPagination.pageSize,
        filters: reportFilters,
      });
      setReportList(result.list);
      setReportPagination({ total: result.total });
    } finally {
      setReportLoading(false);
    }
  }, [reportPagination.page, reportPagination.pageSize, reportFilters, setReportList, setReportLoading, setReportPagination]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRowClick = (record: ReportRecord) => {
    navigate(`/report-work/${record.id}`);
  };

  const handlePageChange = (page: number) => {
    setReportPagination({ page });
  };

  const handlePageSizeChange = (size: number) => {
    setReportPagination({ pageSize: size, page: 1 });
  };

  // 日期范围变化
  const handleDateChange = (type: 'start' | 'end', value: string) => {
    const newRange = { ...dateRange, [type]: value };
    setDateRange(newRange);

    if (newRange.start && newRange.end) {
      setReportFilters({ ...reportFilters, dateRange: [newRange.start, newRange.end] });
    } else if (!newRange.start && !newRange.end) {
      setReportFilters({ ...reportFilters, dateRange: undefined });
    }
  };

  const getStatusBadge = (status: ReportStatus) => {
    switch (status) {
      case '已完成':
        return <Badge variant="success">已完成</Badge>;
      case '未完成':
        return <Badge variant="danger">未完成</Badge>;
      case '已补报':
        return <Badge variant="info">已补报</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  const columns = [
    {
      key: 'date',
      title: '日期',
      width: 120,
      render: (row: ReportRecord) => (
        <span className="font-medium">{row.date}</span>
      ),
    },
    {
      key: 'employeeName',
      title: '姓名',
      width: 100,
      render: (row: ReportRecord) => (
        <span className="text-[var(--color-brand)] cursor-pointer hover:underline">
          {row.employeeName}
        </span>
      ),
    },
    {
      key: 'departmentName',
      title: '部门/班组',
      width: 120,
    },
    {
      key: 'shiftType',
      title: '班次',
      width: 100,
    },
    {
      key: 'reportPoint',
      title: '报工点',
      width: 120,
    },
    {
      key: 'reportTime',
      title: '报工时间',
      width: 160,
      render: (row: ReportRecord) => row.reportTime || '-',
    },
    {
      key: 'supplementTime',
      title: '补报时间',
      width: 160,
      render: (row: ReportRecord) => row.reportMethod === '补报' ? (row.reportTime || '-') : '-',
    },
    {
      key: 'status',
      title: '状态',
      width: 100,
      render: (row: ReportRecord) => getStatusBadge(row.status),
    },
    {
      key: 'actions',
      title: '操作',
      width: 80,
      render: (row: ReportRecord) => (
        <Button
          variant="ghost"
          size="sm"
          icon={<EyeIcon className="w-4 h-4" />}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/report-work/${row.id}`);
          }}
        >
          查看
        </Button>
      ),
    },
  ];

  const statusOptions = [
    { value: '', label: '全部状态' },
    { value: '已完成', label: '已完成' },
    { value: '未完成', label: '未完成' },
    { value: '已补报', label: '已补报' },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* 页面头部 */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface-card)]">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">报工记录</h1>
          <span className="text-sm text-[var(--color-text-secondary)]">
            共 {reportPagination.total} 条记录
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" icon={<RefreshCw className="w-4 h-4" />} onClick={loadData}>
            刷新
          </Button>
          <Button variant="secondary" size="sm" icon={<DownloadIcon className="w-4 h-4" />} onClick={() => {}}>
            导出
          </Button>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="px-6 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface-bg)]">
        <div className="flex items-center gap-4">
          {/* 搜索框 */}
          <div className="w-[280px]">
            <SearchInput
              placeholder="搜索姓名/部门/报工点"
              value={reportFilters.searchText || ''}
              onChange={(e) => setReportFilters({ searchText: e.target.value })}
              onSearch={(val) => setReportFilters({ searchText: val })}
            />
          </div>

          {/* 状态筛选 */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-[var(--color-text-secondary)] shrink-0">状态:</span>
            <Select
              options={statusOptions}
              value={reportFilters.status || ''}
              onChange={(e) => setReportFilters({ status: e.target.value as ReportStatus | '' })}
              className="w-[120px]"
            />
          </div>

          {/* 日期范围选择 */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-[var(--color-text-secondary)] shrink-0">日期:</span>
            <Input
              type="date"
              value={dateRange.start}
              onChange={(e) => handleDateChange('start', e.target.value)}
              className="w-[140px]"
            />
            <span className="text-sm text-[var(--color-text-secondary)]">至</span>
            <Input
              type="date"
              value={dateRange.end}
              onChange={(e) => handleDateChange('end', e.target.value)}
              className="w-[140px]"
            />
          </div>

          {/* 重置按钮 */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setReportFilters({});
              setDateRange({ start: '', end: '' });
            }}
          >
            重置
          </Button>
        </div>
      </div>

      {/* 数据表格 */}
      <div className="flex-1 overflow-auto p-6">
        <Table
          columns={columns}
          data={reportList}
          rowKey="id"
          onRowClick={handleRowClick}
          loading={reportLoading}
          emptyText="暂无报工记录"
        />
      </div>

      {/* 分页栏 */}
      <div className="px-6 py-3 border-t border-[var(--color-border)] bg-[var(--color-surface-card)]">
        <Pagination
          current={reportPagination.page}
          pageSize={reportPagination.pageSize}
          total={reportPagination.total}
          onChange={handlePageChange}
          pageSizeOptions={[10, 20, 50, 100]}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>
    </div>
  );
}