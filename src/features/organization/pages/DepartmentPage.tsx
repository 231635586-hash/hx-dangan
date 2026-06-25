import { useState, useEffect, useCallback } from 'react';
import { List, Network, Download, Upload, RefreshCw } from 'lucide-react';
import { SearchInput } from '@/components/ui/SearchInput';
import { Card, CardBody } from '@/components/ui/Card';
import { Empty } from '@/components/ui/Empty';
import { Loading } from '@/components/ui/Loading';
import { PageHeader, FilterBar } from '@/components/layout';
import { TableToolbar, type TableToolbarAction } from '@/components/data';
import { useToast } from '@/components/ui/Toast';
import { useDeleteConfirm } from '@/hooks/useDeleteConfirm';
import { DepartmentTree, DepartmentMindMap, DepartmentFormModal, DepartmentDetailPanel, ImportModal } from '../components';
import {
  getDepartmentTree,
  getMindMapData,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentFullPath,
  getPositions,
  importDepartments,
} from '../services/api';
import type { DepartmentTreeNode, MindMapNode, DepartmentFormData } from '../types';

type ViewMode = 'list' | 'mindmap';

export const DepartmentPage = () => {
  const { addToast } = useToast();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [treeData, setTreeData] = useState<DepartmentTreeNode[]>([]);
  const [mindMapData, setMindMapData] = useState<MindMapNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | undefined>();

  const [importModalOpen, setImportModalOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedParentNode, setSelectedParentNode] = useState<DepartmentTreeNode | null>(null);
  const [parentFullPath, setParentFullPath] = useState<string>('');
  const [editNode, setEditNode] = useState<DepartmentTreeNode | null>(null);
  const [editFullPath, setEditFullPath] = useState<string>('');

  const [detailPanelVisible, setDetailPanelVisible] = useState(false);
  const [detailDepartment, setDetailDepartment] = useState<DepartmentTreeNode | null>(null);
  const [detailPositionCount, setDetailPositionCount] = useState(0);
  const [detailEstablishmentCount, setDetailEstablishmentCount] = useState(0);

  const [searchKeyword, setSearchKeyword] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [treeRes, mindmapRes] = await Promise.all([
        getDepartmentTree(),
        getMindMapData(),
      ]);

      if (treeRes.code === 0 && treeRes.data) {
        setTreeData(treeRes.data);
      }
      if (mindmapRes.code === 0 && mindmapRes.data) {
        setMindMapData(mindmapRes.data);
      }
    } catch (error) {
      console.error('加载部门数据失败', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = useCallback(() => {
    loadData();
  }, [loadData]);

  const handleAddChild = useCallback((parentNode: DepartmentTreeNode) => {
    setModalMode('create');
    setSelectedParentNode(parentNode);
    setParentFullPath(getDepartmentFullPath(parentNode.id));
    setEditNode(null);
    setEditFullPath('');
    setModalOpen(true);
  }, []);

  const handleEdit = useCallback((node: DepartmentTreeNode) => {
    setModalMode('edit');
    setEditNode(node);
    setEditFullPath(getDepartmentFullPath(node.id));
    setSelectedParentNode(null);
    setParentFullPath('');
    setModalOpen(true);
  }, []);

  // 删除确认
  const { confirmDialog: deleteDialog, ask: askDelete } = useDeleteConfirm<DepartmentTreeNode>({
    onDelete: (item) => deleteDepartment(item.id),
    getName: (item) => item.name,
    onSuccess: handleRefresh,
  });

  const handleMindMapDoubleClick = useCallback(
    (node: MindMapNode) => {
      const findTreeNode = (nodes: DepartmentTreeNode[], id: string): DepartmentTreeNode | undefined => {
        for (const n of nodes) {
          if (n.id === id) return n;
          if (n.children) {
            const found = findTreeNode(n.children, id);
            if (found) return found;
          }
        }
        return undefined;
      };

      const treeNode = findTreeNode(treeData, node.id);
      if (treeNode) {
        handleEdit(treeNode);
      }
    },
    [treeData, handleEdit]
  );

  const handleSubmit = async (data: DepartmentFormData) => {
    if (modalMode === 'create') {
      const res = await createDepartment(data);
      if (res.code !== 0) {
        throw new Error(res.message || '创建失败');
      }
      const treeRes = await getDepartmentTree();
      if (treeRes.code === 0 && treeRes.data) {
        setTreeData(treeRes.data);
      }
      const mindmapRes = await getMindMapData();
      if (mindmapRes.code === 0 && mindmapRes.data) {
        setMindMapData(mindmapRes.data);
      }
    } else {
      if (!editNode) return;
      const res = await updateDepartment(editNode.id, data);
      if (res.code !== 0) {
        throw new Error(res.message || '更新失败');
      }
      const treeRes = await getDepartmentTree();
      if (treeRes.code === 0 && treeRes.data) {
        setTreeData(treeRes.data);
      }
      const mindmapRes = await getMindMapData();
      if (mindmapRes.code === 0 && mindmapRes.data) {
        setMindMapData(mindmapRes.data);
      }
    }
    setSelectedId(undefined);
  };

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setSelectedParentNode(null);
    setParentFullPath('');
    setEditNode(null);
    setEditFullPath('');
  }, []);

  const handleViewDetail = useCallback(async (node: DepartmentTreeNode) => {
    setDetailDepartment(node);
    setDetailPanelVisible(true);
    const posRes = await getPositions(node.id);
    if (posRes.code === 0 && posRes.data) {
      setDetailPositionCount(posRes.data.length);
    }
    setDetailEstablishmentCount(0);
  }, []);

  const handleNavigateDepartment = useCallback(
    (departmentId: string) => {
      setSelectedId(departmentId);
      const node = treeData.find((n) => n.id === departmentId);
      if (node) {
        setDetailDepartment(node);
        setDetailPositionCount(0);
        setDetailEstablishmentCount(0);
      }
    },
    [treeData]
  );

  const toolbarActions: TableToolbarAction[] = [
    {
      key: 'refresh',
      label: '刷新',
      icon: <RefreshCw className="w-4 h-4" />,
      onClick: handleRefresh,
    },
    {
      key: 'import',
      label: '导入',
      icon: <Upload className="w-4 h-4" />,
      onClick: () => setImportModalOpen(true),
    },
    {
      key: 'export',
      label: '导出',
      icon: <Download className="w-4 h-4" />,
      onClick: () => addToast('导出功能开发中', 'info'),
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <PageHeader
        title="部门管理"
        extra={
          <>
            {/* 视图切换 */}
            <div className="flex items-center border border-[var(--color-border)] rounded-[var(--radius-md)] overflow-hidden">
              <button
                className={`flex items-center gap-1.5 px-3 h-8 text-sm transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[var(--color-brand)] text-white'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-bg)]'
                }`}
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
                列表视图
              </button>
              <button
                className={`flex items-center gap-1.5 px-3 h-8 text-sm transition-colors ${
                  viewMode === 'mindmap'
                    ? 'bg-[var(--color-brand)] text-white'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-bg)]'
                }`}
                onClick={() => setViewMode('mindmap')}
              >
                <Network className="w-4 h-4" />
                架构图
              </button>
            </div>
            <TableToolbar actions={toolbarActions} />
          </>
        }
      />

      <FilterBar>
        <div className="w-[320px]">
          <SearchInput
            placeholder="搜索部门..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onSearch={(val) => setSearchKeyword(val)}
          />
        </div>
      </FilterBar>

      <div className="flex-1 overflow-auto p-6">
        {loading ? (
          <Loading text="加载中..." />
        ) : viewMode === 'list' ? (
          <Card>
            <CardBody className="p-0">
              {treeData.length > 0 ? (
                <DepartmentTree
                  data={treeData}
                  selectedId={selectedId}
                  searchKeyword={searchKeyword}
                  onAddChild={handleAddChild}
                  onEdit={handleEdit}
                  onDelete={askDelete}
                  onSelect={(node) => setSelectedId(node.id)}
                  onViewDetail={handleViewDetail}
                />
              ) : (
                <Empty description="暂无部门数据" />
              )}
            </CardBody>
          </Card>
        ) : (
          <Card>
            <CardBody className="p-0">
              {mindMapData.length > 0 ? (
                <DepartmentMindMap
                  data={mindMapData}
                  selectedId={selectedId}
                  onNodeClick={(node) => setSelectedId(node.id)}
                  onNodeDoubleClick={handleMindMapDoubleClick}
                />
              ) : (
                <Empty description="暂无数据" />
              )}
            </CardBody>
          </Card>
        )}
      </div>

      <DepartmentFormModal
        open={modalOpen}
        mode={modalMode}
        parentNode={selectedParentNode}
        parentFullPath={parentFullPath}
        editNode={editNode}
        editFullPath={editFullPath}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
      />

      <ImportModal
        open={importModalOpen}
        title="部门导入"
        templateColumns={['部门名称', '上级部门路径']}
        templateData={[
          ['华翔科技', '华翔集团'],
          ['研发部', '华翔集团/华翔科技'],
        ]}
        onClose={() => setImportModalOpen(false)}
        onImport={async (data) => {
          const result = await importDepartments(
            data.map((row: any) => ({
              departmentName: row['部门名称'],
              parentDepartmentPath: row['上级部门路径'],
            }))
          );
          if (result.success > 0) {
            handleRefresh();
          }
          return result;
        }}
      />

      <DepartmentDetailPanel
        visible={detailPanelVisible}
        department={detailDepartment}
        positionCount={detailPositionCount}
        establishmentCount={detailEstablishmentCount}
        onClose={() => setDetailPanelVisible(false)}
        onNavigateDepartment={handleNavigateDepartment}
      />

      {deleteDialog}
    </div>
  );
};
