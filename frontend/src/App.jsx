import { Navigate, Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AppLayout from './components/AppLayout';
import Login from './pages/Login';
import ClientIdPage from './pages/ClientIdPage';
import { useTenant } from './context/TenantContext';
import Dashboard from './pages/Dashboard';
import DocumentList from './pages/DocumentList';
import Approvals from './pages/Approvals';
import DocumentForm from './pages/DocumentForm';
import DocumentDetail from './pages/DocumentDetail';
import DocumentPrint from './pages/DocumentPrint';
import Chat from './pages/Chat';
import Users from './pages/Users';
import Branches from './pages/Branches';
import OrganizationDetails from './pages/OrganizationDetails';
import StaffList from './pages/staff/StaffList';
import StaffForm from './pages/staff/StaffForm';
import ComingSoon from './pages/ComingSoon';
import MemberDetail from './pages/membership/MemberDetail';
import MemberForm from './pages/membership/MemberForm';
import ViewMemberDetail from './pages/membership/ViewMemberDetail';
import Locations from './pages/Locations';
import LoanList from './pages/loan/LoanList';
import LoanForm from './pages/loan/LoanForm';
import ViewLoanDetail from './pages/loan/ViewLoanDetail';
import LoanRequestList from './pages/loan/LoanRequestList';
import LoanRequestForm from './pages/loan/LoanRequestForm';
import ViewLoanRequest from './pages/loan/ViewLoanRequest';
import LoanRequestPrint from './pages/loan/LoanRequestPrint';
import LoanApplicationList from './pages/loan/LoanApplicationList';
import LoanApplicationForm from './pages/loan/LoanApplicationForm';
import ViewLoanApplication from './pages/loan/ViewLoanApplication';
import LoanApplicationPrint from './pages/loan/LoanApplicationPrint';
import LoanRulesList from './pages/loan/LoanRulesList';
import LoanRulesForm from './pages/loan/LoanRulesForm';
import ViewLoanRules from './pages/loan/ViewLoanRules';
import LoanRulesPrint from './pages/loan/LoanRulesPrint';
import LoanPratigyaList from './pages/loan/LoanPratigyaList';
import LoanPratigyaForm from './pages/loan/LoanPratigyaForm';
import ViewLoanPratigya from './pages/loan/ViewLoanPratigya';
import LoanPratigyaPrint from './pages/loan/LoanPratigyaPrint';
import LoanManjurinaamaList from './pages/loan/LoanManjurinaamaList';
import LoanManjurinaamaForm from './pages/loan/LoanManjurinaamaForm';
import ViewLoanManjurinaama from './pages/loan/ViewLoanManjurinaama';
import LoanManjurinaamaPrint from './pages/loan/LoanManjurinaamaPrint';
import LoanPariwarikSwikritiList from './pages/loan/LoanPariwarikSwikritiList';
import LoanPariwarikSwikritiForm from './pages/loan/LoanPariwarikSwikritiForm';
import ViewLoanPariwarikSwikriti from './pages/loan/ViewLoanPariwarikSwikriti';
import LoanPariwarikSwikritiPrint from './pages/loan/LoanPariwarikSwikritiPrint';
import LoanBektigatJamaniList from './pages/loan/LoanBektigatJamaniList';
import LoanBektigatJamaniForm from './pages/loan/LoanBektigatJamaniForm';
import ViewLoanBektigatJamani from './pages/loan/ViewLoanBektigatJamani';
import LoanBektigatJamaniPrint from './pages/loan/LoanBektigatJamaniPrint';
import LoanDhitoTamasukList from './pages/loan/LoanDhitoTamasukList';
import LoanDhitoTamasukForm from './pages/loan/LoanDhitoTamasukForm';
import ViewLoanDhitoTamasuk from './pages/loan/ViewLoanDhitoTamasuk';
import LoanDhitoTamasukPrint from './pages/loan/LoanDhitoTamasukPrint';
import LoanPersonalTamasukList from './pages/loan/LoanPersonalTamasukList';
import LoanPersonalTamasukForm from './pages/loan/LoanPersonalTamasukForm';
import ViewLoanPersonalTamasuk from './pages/loan/ViewLoanPersonalTamasuk';
import LoanPersonalTamasukPrint from './pages/loan/LoanPersonalTamasukPrint';
import LoanPurposeList from './pages/loan/LoanPurposeList';
import LoanPurposeForm from './pages/loan/LoanPurposeForm';
import ViewLoanPurpose from './pages/loan/ViewLoanPurpose';
import LoanPurposePrint from './pages/loan/LoanPurposePrint';
import LoanMalpotList from './pages/loan/LoanMalpotList';
import LoanMalpotForm from './pages/loan/LoanMalpotForm';
import ViewLoanMalpot from './pages/loan/ViewLoanMalpot';
import LoanMalpotPrint from './pages/loan/LoanMalpotPrint';
import LoanNaapiSakhaList from './pages/loan/LoanNaapiSakhaList';
import LoanNaapiSakhaForm from './pages/loan/LoanNaapiSakhaForm';
import ViewLoanNaapiSakha from './pages/loan/ViewLoanNaapiSakha';
import LoanNaapiSakhaPrint from './pages/loan/LoanNaapiSakhaPrint';
import LoanAnalysis5cList from './pages/loan/LoanAnalysis5cList';
import LoanAnalysis5cForm from './pages/loan/LoanAnalysis5cForm';
import ViewLoanAnalysis5c from './pages/loan/ViewLoanAnalysis5c';
import LoanAnalysis5cPrint from './pages/loan/LoanAnalysis5cPrint';

function RequireTenant({ children }) {
  const { tenant, verifying } = useTenant();
  if (verifying) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper text-sm text-slate-600">
        Verifying workspace…
      </div>
    );
  }
  return tenant ? children : <Navigate to="/client" replace />;
}

function RequireAuth({ children }) {
  const token = useSelector((s) => s.auth.token);
  const { tenant, verifying } = useTenant();
  if (verifying) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper text-sm text-slate-600">
        Verifying workspace…
      </div>
    );
  }
  if (!tenant) return <Navigate to="/client" replace />;
  return token ? children : <Navigate to="/login" replace />;
}

// Hides a page from people who lack the permission
function Guard({ perm, children }) {
  // perm can be one permission or a list (any one of them is enough)
  const allowed = useSelector((s) => [].concat(perm).some((p) => s.auth.user?.permissions?.includes(p)));
  return allowed ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/client" element={<ClientIdPage />} />
      <Route path="/login" element={<RequireTenant><Login /></RequireTenant>} />
      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route index element={<Dashboard />} />

        {/* <Route path="documents" element={<DocumentList />} />
        <Route path="documents/new" element={<Guard perm="document.create"><DocumentForm /></Guard>} />
        <Route path="documents/:id" element={<DocumentDetail />} />
        <Route path="documents/:id/edit" element={<Guard perm="document.create"><DocumentForm /></Guard>} />
        <Route path="documents/:id/print" element={<Guard perm="document.print"><DocumentPrint /></Guard>} /> */}

        <Route path="approvals" element={<Guard perm={['document.approve', 'membership.approve', 'loan.approve', 'loanrequest.approve', 'loanapplication.approve', 'loanrule.approve', 'loanpratigya.approve', 'loanmanjurinaama.approve', 'loanpariwarikswikriti.approve', 'loanbektigatjamani.approve', 'loandhitotamasuk.approve', 'loanpersonaltamasuk.approve', 'loanpurpose.approve', 'loanmalpot.approve', 'loannaapi.approve', 'loananalysis5c.approve']}><Approvals /></Guard>} />

        <Route path="chat" element={<Guard perm="chat.use"><Chat /></Guard>} />

        <Route path="membership" element={<Guard perm="membership.view"><MemberDetail /></Guard>} />
        <Route path="membership/new" element={<Guard perm="membership.create"><MemberForm /></Guard>} />
        <Route path="membership/edit/:memberNo" element={<Guard perm="membership.edit"><MemberForm /></Guard>} />
        <Route path="membership/:memberNo" element={<Guard perm="membership.view"><ViewMemberDetail /></Guard>} />

        <Route path="loan" element={<Navigate to="/loan/request" replace />} />
        <Route path="loan/request" element={<Guard perm="loanrequest.view"><LoanRequestList /></Guard>} />
        <Route path="loan/request/new" element={<Guard perm="loanrequest.create"><LoanRequestForm /></Guard>} />
        <Route path="loan/request/edit/:id" element={<Guard perm="loanrequest.edit"><LoanRequestForm /></Guard>} />
        <Route path="loan/request/:id" element={<Guard perm="loanrequest.view"><ViewLoanRequest /></Guard>} />
        <Route path="loan/request/print/:id" element={<Guard perm="loanrequest.view"><LoanRequestPrint /></Guard>} />

        <Route path="loan/detail" element={<Guard perm="loan.view"><LoanList /></Guard>} />
        <Route path="loan/detail/new" element={<Guard perm="loan.create"><LoanForm /></Guard>} />
        <Route path="loan/detail/edit/:loanNo" element={<Guard perm="loan.edit"><LoanForm /></Guard>} />
        <Route path="loan/detail/:loanNo" element={<Guard perm="loan.view"><ViewLoanDetail /></Guard>} />

        <Route path="loan/application" element={<Guard perm="loanapplication.view"><LoanApplicationList /></Guard>} />
        <Route path="loan/application/new" element={<Guard perm="loanapplication.create"><LoanApplicationForm /></Guard>} />
        <Route path="loan/application/edit/:id" element={<Guard perm="loanapplication.edit"><LoanApplicationForm /></Guard>} />
        <Route path="loan/application/:id" element={<Guard perm="loanapplication.view"><ViewLoanApplication /></Guard>} />
        <Route path="loan/application/print/:id" element={<Guard perm="loanapplication.view"><LoanApplicationPrint /></Guard>} />

        <Route path="loan/rules" element={<Guard perm="loanrule.view"><LoanRulesList /></Guard>} />
        <Route path="loan/rules/new" element={<Guard perm="loanrule.create"><LoanRulesForm /></Guard>} />
        <Route path="loan/rules/edit/:id" element={<Guard perm="loanrule.edit"><LoanRulesForm /></Guard>} />
        <Route path="loan/rules/:id" element={<Guard perm="loanrule.view"><ViewLoanRules /></Guard>} />
        <Route path="loan/rules/print/:id" element={<Guard perm="loanrule.view"><LoanRulesPrint /></Guard>} />

        <Route path="loan/pratigya" element={<Guard perm="loanpratigya.view"><LoanPratigyaList /></Guard>} />
        <Route path="loan/pratigya/new" element={<Guard perm="loanpratigya.create"><LoanPratigyaForm /></Guard>} />
        <Route path="loan/pratigya/edit/:id" element={<Guard perm="loanpratigya.edit"><LoanPratigyaForm /></Guard>} />
        <Route path="loan/pratigya/:id" element={<Guard perm="loanpratigya.view"><ViewLoanPratigya /></Guard>} />
        <Route path="loan/pratigya/print/:id" element={<Guard perm="loanpratigya.view"><LoanPratigyaPrint /></Guard>} />

        <Route path="loan/manjurinaama" element={<Guard perm="loanmanjurinaama.view"><LoanManjurinaamaList /></Guard>} />
        <Route path="loan/manjurinaama/new" element={<Guard perm="loanmanjurinaama.create"><LoanManjurinaamaForm /></Guard>} />
        <Route path="loan/manjurinaama/edit/:id" element={<Guard perm="loanmanjurinaama.edit"><LoanManjurinaamaForm /></Guard>} />
        <Route path="loan/manjurinaama/:id" element={<Guard perm="loanmanjurinaama.view"><ViewLoanManjurinaama /></Guard>} />
        <Route path="loan/manjurinaama/:id/edit" element={<Guard perm="loanmanjurinaama.edit"><LoanManjurinaamaForm /></Guard>} />
        <Route path="loan/manjurinaama/:id/print" element={<Guard perm="loanmanjurinaama.view"><LoanManjurinaamaPrint /></Guard>} />
        <Route path="loan/manjurinaama/print/:id" element={<Guard perm="loanmanjurinaama.view"><LoanManjurinaamaPrint /></Guard>} />

        <Route path="loan/pariwarik-swikriti" element={<Guard perm="loanpariwarikswikriti.view"><LoanPariwarikSwikritiList /></Guard>} />
        <Route path="loan/pariwarik-swikriti/new" element={<Guard perm="loanpariwarikswikriti.create"><LoanPariwarikSwikritiForm /></Guard>} />
        <Route path="loan/pariwarik-swikriti/edit/:id" element={<Guard perm="loanpariwarikswikriti.edit"><LoanPariwarikSwikritiForm /></Guard>} />
        <Route path="loan/pariwarik-swikriti/:id" element={<Guard perm="loanpariwarikswikriti.view"><ViewLoanPariwarikSwikriti /></Guard>} />
        <Route path="loan/pariwarik-swikriti/:id/edit" element={<Guard perm="loanpariwarikswikriti.edit"><LoanPariwarikSwikritiForm /></Guard>} />
        <Route path="loan/pariwarik-swikriti/:id/print" element={<Guard perm="loanpariwarikswikriti.view"><LoanPariwarikSwikritiPrint /></Guard>} />
        <Route path="loan/pariwarik-swikriti/print/:id" element={<Guard perm="loanpariwarikswikriti.view"><LoanPariwarikSwikritiPrint /></Guard>} />

        <Route path="loan/bektigat-jamani" element={<Guard perm="loanbektigatjamani.view"><LoanBektigatJamaniList /></Guard>} />
        <Route path="loan/bektigat-jamani/new" element={<Guard perm="loanbektigatjamani.create"><LoanBektigatJamaniForm /></Guard>} />
        <Route path="loan/bektigat-jamani/edit/:id" element={<Guard perm="loanbektigatjamani.edit"><LoanBektigatJamaniForm /></Guard>} />
        <Route path="loan/bektigat-jamani/:id" element={<Guard perm="loanbektigatjamani.view"><ViewLoanBektigatJamani /></Guard>} />
        <Route path="loan/bektigat-jamani/:id/edit" element={<Guard perm="loanbektigatjamani.edit"><LoanBektigatJamaniForm /></Guard>} />
        <Route path="loan/bektigat-jamani/:id/print" element={<Guard perm="loanbektigatjamani.view"><LoanBektigatJamaniPrint /></Guard>} />
        <Route path="loan/bektigat-jamani/print/:id" element={<Guard perm="loanbektigatjamani.view"><LoanBektigatJamaniPrint /></Guard>} />

        <Route path="loan/dhito-tamasuk" element={<Guard perm="loandhitotamasuk.view"><LoanDhitoTamasukList /></Guard>} />
        <Route path="loan/dhito-tamasuk/new" element={<Guard perm="loandhitotamasuk.create"><LoanDhitoTamasukForm /></Guard>} />
        <Route path="loan/dhito-tamasuk/edit/:id" element={<Guard perm="loandhitotamasuk.edit"><LoanDhitoTamasukForm /></Guard>} />
        <Route path="loan/dhito-tamasuk/:id" element={<Guard perm="loandhitotamasuk.view"><ViewLoanDhitoTamasuk /></Guard>} />
        <Route path="loan/dhito-tamasuk/:id/edit" element={<Guard perm="loandhitotamasuk.edit"><LoanDhitoTamasukForm /></Guard>} />
        <Route path="loan/dhito-tamasuk/:id/print" element={<Guard perm="loandhitotamasuk.view"><LoanDhitoTamasukPrint /></Guard>} />
        <Route path="loan/dhito-tamasuk/print/:id" element={<Guard perm="loandhitotamasuk.view"><LoanDhitoTamasukPrint /></Guard>} />

        <Route path="loan/personal-tamasuk" element={<Guard perm="loanpersonaltamasuk.view"><LoanPersonalTamasukList /></Guard>} />
        <Route path="loan/personal-tamasuk/new" element={<Guard perm="loanpersonaltamasuk.create"><LoanPersonalTamasukForm /></Guard>} />
        <Route path="loan/personal-tamasuk/edit/:id" element={<Guard perm="loanpersonaltamasuk.edit"><LoanPersonalTamasukForm /></Guard>} />
        <Route path="loan/personal-tamasuk/:id" element={<Guard perm="loanpersonaltamasuk.view"><ViewLoanPersonalTamasuk /></Guard>} />
        <Route path="loan/personal-tamasuk/:id/edit" element={<Guard perm="loanpersonaltamasuk.edit"><LoanPersonalTamasukForm /></Guard>} />
        <Route path="loan/personal-tamasuk/:id/print" element={<Guard perm="loanpersonaltamasuk.view"><LoanPersonalTamasukPrint /></Guard>} />
        <Route path="loan/personal-tamasuk/print/:id" element={<Guard perm="loanpersonaltamasuk.view"><LoanPersonalTamasukPrint /></Guard>} />

        <Route path="loan/purpose" element={<Guard perm="loanpurpose.view"><LoanPurposeList /></Guard>} />
        <Route path="loan/purpose/new" element={<Guard perm="loanpurpose.create"><LoanPurposeForm /></Guard>} />
        <Route path="loan/purpose/edit/:id" element={<Guard perm="loanpurpose.edit"><LoanPurposeForm /></Guard>} />
        <Route path="loan/purpose/:id" element={<Guard perm="loanpurpose.view"><ViewLoanPurpose /></Guard>} />
        <Route path="loan/purpose/:id/edit" element={<Guard perm="loanpurpose.edit"><LoanPurposeForm /></Guard>} />
        <Route path="loan/purpose/:id/print" element={<Guard perm="loanpurpose.view"><LoanPurposePrint /></Guard>} />
        <Route path="loan/purpose/print/:id" element={<Guard perm="loanpurpose.view"><LoanPurposePrint /></Guard>} />

        <Route path="loan/malpot-application" element={<Guard perm="loanmalpot.view"><LoanMalpotList /></Guard>} />
        <Route path="loan/malpot-application/new" element={<Guard perm="loanmalpot.create"><LoanMalpotForm /></Guard>} />
        <Route path="loan/malpot-application/edit/:id" element={<Guard perm="loanmalpot.edit"><LoanMalpotForm /></Guard>} />
        <Route path="loan/malpot-application/:id" element={<Guard perm="loanmalpot.view"><ViewLoanMalpot /></Guard>} />
        <Route path="loan/malpot-application/:id/edit" element={<Guard perm="loanmalpot.edit"><LoanMalpotForm /></Guard>} />
        <Route path="loan/malpot-application/:id/print" element={<Guard perm="loanmalpot.view"><LoanMalpotPrint /></Guard>} />
        <Route path="loan/malpot-application/print/:id" element={<Guard perm="loanmalpot.view"><LoanMalpotPrint /></Guard>} />

        <Route path="loan/naapi-saakha" element={<Guard perm="loannaapi.view"><LoanNaapiSakhaList /></Guard>} />
        <Route path="loan/naapi-saakha/new" element={<Guard perm="loannaapi.create"><LoanNaapiSakhaForm /></Guard>} />
        <Route path="loan/naapi-saakha/edit/:id" element={<Guard perm="loannaapi.edit"><LoanNaapiSakhaForm /></Guard>} />
        <Route path="loan/naapi-saakha/:id" element={<Guard perm="loannaapi.view"><ViewLoanNaapiSakha /></Guard>} />
        <Route path="loan/naapi-saakha/:id/edit" element={<Guard perm="loannaapi.edit"><LoanNaapiSakhaForm /></Guard>} />
        <Route path="loan/naapi-saakha/:id/print" element={<Guard perm="loannaapi.view"><LoanNaapiSakhaPrint /></Guard>} />
        <Route path="loan/naapi-saakha/print/:id" element={<Guard perm="loannaapi.view"><LoanNaapiSakhaPrint /></Guard>} />

        <Route path="loan/analysis5c" element={<Guard perm="loananalysis5c.view"><LoanAnalysis5cList /></Guard>} />
        <Route path="loan/analysis5c/new" element={<Guard perm="loananalysis5c.create"><LoanAnalysis5cForm /></Guard>} />
        <Route path="loan/analysis5c/edit/:id" element={<Guard perm="loananalysis5c.edit"><LoanAnalysis5cForm /></Guard>} />
        <Route path="loan/analysis5c/:id" element={<Guard perm="loananalysis5c.view"><ViewLoanAnalysis5c /></Guard>} />
        <Route path="loan/analysis5c/:id/edit" element={<Guard perm="loananalysis5c.edit"><LoanAnalysis5cForm /></Guard>} />
        <Route path="loan/analysis5c/:id/print" element={<Guard perm="loananalysis5c.view"><LoanAnalysis5cPrint /></Guard>} />
        <Route path="loan/analysis5c/print/:id" element={<Guard perm="loananalysis5c.view"><LoanAnalysis5cPrint /></Guard>} />

        <Route path="loan/mortgage-deed" element={<ComingSoon title="Loan Mortgage Deed" description="Details of sanctioned loans." />} />

        <Route path="location" element={<Guard perm="membership.view"><Locations /></Guard>} />

        <Route path="staff" element={<Guard perm="staff.view"><StaffList /></Guard>} />
        <Route path="staff/new" element={<Guard perm="staff.manage"><StaffForm /></Guard>} />
        <Route path="staff/edit/:staffNo" element={<Guard perm="staff.manage"><StaffForm /></Guard>} />

        <Route path="users" element={<Guard perm="user.manage"><Users /></Guard>} />
        <Route path="branches" element={<Guard perm="branch.manage"><Branches /></Guard>} />
        <Route path="organization" element={<Guard perm="user.manage"><OrganizationDetails /></Guard>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
