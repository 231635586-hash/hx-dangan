import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardBody, Button } from '@/components/ui';
import { useReportWorkStore } from '../store';
import { fetchReportById } from '../services/api';
import { ArrowLeftIcon } from 'lucide-react';

export function ReportWorkDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentReport, setCurrentReport } = useReportWorkStore();

  useEffect(() => {
    if (id) {
      fetchReportById(id).then((data) => {
        if (data) {
          setCurrentReport(data);
        }
      });
    }
  }, [id, setCurrentReport]);

  const handleBack = () => {
    navigate('/report-work');
  };

  const handleStartSupplement = () => {
    navigate(`/report-work/supplement/${currentReport?.date}`);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case '已完成':
        return <span className="px-2 py-0.5 rounded-full text-xs bg-[var(--color-status-success-bg)] text-[var(--color-status-success)]">已完成</span>;
      case '未完成':
        return <span className="px-2 py-0.5 rounded-full text-xs bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger)]">未完成</span>;
      case '已补报':
        return <span className="px-2 py-0.5 rounded-full text-xs bg-[var(--color-status-info-bg)] text-[var(--color-status-info)]">已补报</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-xs bg-[var(--color-surface-bg)] text-[var(--color-text-secondary)]">{status}</span>;
    }
  };

  if (!currentReport) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[var(--color-text-secondary)]">加载中...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 页面标题栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" icon={<ArrowLeftIcon className="w-4 h-4" />} onClick={handleBack}>
            返回
          </Button>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">报工详情</h1>
        </div>
      </div>

      {/* 基本信息卡片 */}
      <Card>
        <CardHeader>
          <CardTitle>基本信息</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-text-secondary)]">日期</span>
              <span className="font-medium">{currentReport.date}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-text-secondary)]">姓名</span>
              <span className="font-medium">{currentReport.employeeName}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-text-secondary)]">部门/班组</span>
              <span className="font-medium">{currentReport.departmentName}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-text-secondary)]">班次</span>
              <span className="font-medium">{currentReport.shiftType}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-text-secondary)]">报工点</span>
              <span className="font-medium">{currentReport.reportPoint || '-'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-text-secondary)]">报工时间</span>
              <span className="font-medium">{currentReport.reportTime || '-'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-text-secondary)]">报工方式</span>
              <span className={currentReport.reportMethod === '补报' ? 'text-[var(--color-status-warning)] font-medium' : 'font-medium'}>
                {currentReport.reportMethod}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
              <span className="text-[var(--color-text-secondary)]">状态</span>
              {getStatusBadge(currentReport.status)}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* 操作历史卡片 */}
      <Card>
        <CardHeader>
          <CardTitle>操作历史</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-1 h-full bg-[var(--color-brand)] rounded-full" />
              <div className="flex-1">
                <div className="text-sm text-[var(--color-text-secondary)] mb-1">
                  {currentReport.reportTime || currentReport.updatedAt}
                </div>
                <div className="text-sm">
                  <span className="font-medium">{currentReport.employeeName}</span>
                  <span className="text-[var(--color-text-secondary)]"> 扫码报到</span>
                  {currentReport.reportPoint && (
                    <>
                      <span className="text-[var(--color-text-secondary)]">，报工点：</span>
                      <span className="font-medium">{currentReport.reportPoint}</span>
                    </>
                  )}
                  <span className="text-[var(--color-text-secondary)]">，班次：</span>
                  <span className="font-medium">{currentReport.shiftType}</span>
                </div>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* 底部操作栏 - 仅未完成的记录显示补报按钮 */}
      {currentReport.status === '未完成' && (
        <div className="flex justify-center">
          <Button size="lg" onClick={handleStartSupplement}>
            发起补报
          </Button>
        </div>
      )}
    </div>
  );
}