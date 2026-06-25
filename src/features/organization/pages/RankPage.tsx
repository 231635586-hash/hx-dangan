import { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/Card';
import { Empty } from '@/components/ui/Empty';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { Pagination } from '@/components/ui/Pagination';
import { Loading } from '@/components/ui/Loading';
import { useToast } from '@/components/ui/Toast';
import { PageHeader, FilterBar, FilterField } from '@/components/layout';
import { TableToolbar, type TableToolbarAction } from '@/components/data';
import { useDeleteConfirm } from '@/hooks/useDeleteConfirm';
import { RankList, RankFormModal } from '../components';
import {
  getRanks,
  createRank,
  updateRank,
  deleteRank,
} from '../services/api';
import type { Rank, RankTrackType, RankLevelType } from '../types';

const PAGE_SIZE = 10;

export const RankPage = () => {
  const { addToast } = useToast();
  const [allRanks, setAllRanks] = useState<Rank[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataVersion, setDataVersion] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [trackFilter, setTrackFilter] = useState<RankTrackType | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<RankLevelType | 'all'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editRank, setEditRank] = useState<Rank | null>(null);

  // 加载职级列表
  const loadRanks = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const res = await getRanks(trackFilter, levelFilter, searchKeyword);
      if (res.code === 0 && res.data) {
        setAllRanks(res.data);
        setDataVersion((v) => v + 1);
        setCurrentPage(1);
      }
    } catch (error) {
      console.error('加载职级列表失败', error);
    } finally {
      setLoading(false);
    }
  }, [trackFilter, levelFilter, searchKeyword]);

  useEffect(() => {
    loadRanks();
  }, [loadRanks]);

  const paginatedRanks = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return allRanks.slice(start, end);
  }, [allRanks, currentPage, pageSize]);

  const trackOptions: { value: RankTrackType | 'all'; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'admin', label: '职能部门' },
    { value: 'tech', label: '技术部门' },
    { value: 'factory', label: '工厂' },
  ];

  const levelOptions: { value: RankLevelType | 'all'; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'high', label: '高层' },
    { value: 'middle', label: '中层' },
    { value: 'low', label: '基层' },
  ];

  const handleAdd = useCallback(() => {
    setModalMode('create');
    setEditRank(null);
    setModalOpen(true);
  }, []);

  const handleEdit = useCallback((rank: Rank) => {
    setModalMode('edit');
    setEditRank(rank);
    setModalOpen(true);
  }, []);

  // 删除确认
  const { confirmDialog: deleteDialog, ask: askDelete } = useDeleteConfirm<Rank>({
    onDelete: (item) => deleteRank(item.id),
    getName: (item) => item.name,
    onSuccess: loadRanks,
  });

  // 提交表单
  const handleSubmit = async (data: { code: string; name: string; track: RankTrackType; level: RankLevelType }) => {
    if (modalMode === 'create') {
      const res = await createRank(data);
      if (res.code !== 0) {
        throw new Error(res.message || '创建失败');
      }
      addToast(`职级"${data.name}"创建成功`, 'success');
    } else {
      if (!editRank) return;
      const res = await updateRank(editRank.id, data);
      if (res.code !== 0) {
        throw new Error(res.message || '更新失败');
      }
      addToast(`职级"${data.name}"更新成功`, 'success');
    }
    await loadRanks();
  };

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setEditRank(null);
  }, []);

  const toolbarActions: TableToolbarAction[] = [
    {
      key: 'refresh',
      label: '刷新',
      icon: <RefreshCw className="w-4 h-4" />,
      onClick: loadRanks,
    },
    {
      key: 'add',
      label: '新增职级',
      icon: <Plus className="w-4 h-4" />,
      variant: 'primary',
      onClick: handleAdd,
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <PageHeader
        title="职级管理"
        description={`共 ${allRanks.length} 个职级`}
        extra={<TableToolbar actions={toolbarActions} />}
      />

      <FilterBar>
        <div className="w-[280px]">
          <SearchInput
            placeholder="搜索职级"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onSearch={(val) => setSearchKeyword(val)}
          />
        </div>
        <FilterField label="职务划分:">
          <Select
            options={trackOptions}
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value as RankTrackType | 'all')}
            className="w-[140px]"
          />
        </FilterField>
        <FilterField label="职层:">
          <Select
            options={levelOptions}
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as RankLevelType | 'all')}
            className="w-[140px]"
          />
        </FilterField>
      </FilterBar>

      <div className="flex-1 overflow-auto p-6">
        {loading ? (
          <Card>
            <CardBody className="p-8">
              <Loading text="加载中..." />
            </CardBody>
          </Card>
        ) : allRanks.length === 0 ? (
          <Empty
            title="暂无职级数据"
            description="点击下方按钮新增第一个职级"
            actionLabel="新增职级"
            onAction={handleAdd}
          />
        ) : (
          <RankList
            key={dataVersion}
            ranks={paginatedRanks}
            onEdit={handleEdit}
            onDelete={askDelete}
            onAddRank={handleAdd}
          />
        )}
      </div>

      {!loading && allRanks.length > 0 && (
        <div className="px-6 py-3 border-t border-[var(--color-border)] bg-[var(--color-surface-card)]">
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={allRanks.length}
            onChange={setCurrentPage}
            onPageSizeChange={(s) => {
              setPageSize(s);
              setCurrentPage(1);
            }}
            pageSizeOptions={[10, 20, 50, 100]}
          />
        </div>
      )}

      <RankFormModal
        open={modalOpen}
        mode={modalMode}
        editRank={editRank}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
      />

      {deleteDialog}
    </div>
  );
};
