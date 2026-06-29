import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout, UnderConstructionPage } from '@/components/layout';
import { ToastProvider, GlobalToastContainer } from '@/components/ui/ToastContext';
import { ArchiveListPage } from '@/features/archive/pages/ArchiveListPage';
import { ArchiveDetailPage } from '@/features/archive/pages/ArchiveDetailPage';
import {
  ReportWorkListPage,
  ReportWorkDetailPage,
  SupplementApplyPage,
  ApproveListPage,
  ApproveDetailPage,
} from '@/features/report-work/pages';
import {
  DepartmentPage,
  PositionPage,
  EstablishmentPage,
  DepartmentArchivePage,
  RankPage,
} from '@/features/organization/pages';
import { FieldLibraryPage } from '@/features/system-settings/pages/FieldLibraryPage';

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Navigate to="/archive" replace />} />

            {/* 组织管理 */}
            <Route path="/organization/department" element={<DepartmentPage />} />
            <Route path="/organization/position" element={<PositionPage />} />
            <Route path="/organization/headcount" element={<EstablishmentPage />} />
            <Route path="/organization/department-archive" element={<DepartmentArchivePage />} />
            <Route path="/organization/rank" element={<RankPage />} />

            {/* 员工档案 */}
            <Route path="/archive" element={<ArchiveListPage />} />
            <Route path="/archive/:id" element={<ArchiveDetailPage />} />
            <Route path="/salary" element={<UnderConstructionPage title="薪资档案" />} />
            <Route path="/salary/:id" element={<UnderConstructionPage title="薪资档案" />} />
            <Route path="/salary-template" element={<UnderConstructionPage title="薪资模版" />} />

            {/* 报工管理 */}
            <Route path="/report-work" element={<ReportWorkListPage />} />
            <Route path="/report-work/:id" element={<ReportWorkDetailPage />} />
            <Route path="/report-work/supplement/:date" element={<SupplementApplyPage />} />
            <Route path="/report-work/approve" element={<ApproveListPage />} />
            <Route path="/report-work/approve/:id" element={<ApproveDetailPage />} />

            {/* 系统管理 · v1.0.8 字段库（M3）*/}
            <Route path="/settings/permission" element={<UnderConstructionPage title="权限配置" />} />
            <Route path="/settings/fields" element={<FieldLibraryPage />} />
            <Route path="/settings/fields/permission" element={<UnderConstructionPage title="字段授权（M4 即将上线）" />} />
          </Routes>
        </AppLayout>
        <GlobalToastContainer />
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;