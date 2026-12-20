import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Eye, Plus, Search, Printer, Edit, BarChart3 } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { errorMessage } from '../../api/axios';
import { loanAnalysis5cApi } from '../../api/loanAnalysis5c';
import { selectCan } from '../../store/authSlice';
import { convertToNepaliNumber } from '../../utils/NepaliConverter';
import { getDecisionForPercentage, formatScoreNum } from '../../constants/analysis5c';

const PER_PAGE = 10;

export default function LoanAnalysis5cList() {
  const location = useLocation();
  const navigate = useNavigate();
  const canCreate = useSelector(selectCan('loananalysis5c.create'));
  const allBranches = useSelector(selectCan('branch.access_all'));

  const [analyses, setAnalyses] = useState([]);
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({
    type: location.state?.message ? 'ok' : '',
    text: location.state?.message || '',
  });

  useEffect(() => {
    if (location.state?.message) navigate(location.pathname, { replace: true, state: null });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const load = useCallback(() => {
    loanAnalysis5cApi
      .list()
      .then(setAnalyses)
      .catch((e) => setMessage({ type: 'error', text: errorMessage(e, '५ सि विश्लेषण सूची लोड गर्न सकिएन') }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const t = term.trim().toLowerCase();
    if (!t) return analyses;
    return analyses.filter((r) =>
      [r.MemberNo, r.BorrowerName, r.MemberName, r.LoanNo, r.LoanPurpose].some((v) =>
        v?.toLowerCase().includes(t)
      )
    );
  }, [analyses, term]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const slice = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  return (
    <>
      <PageHeader
        title="५ ‘सि’ विश्लेषण (5Cs Analysis)"
        subtitle="ऋण मापन प्रतिवेदन — तिर्न सक्ने क्षमता, चरित्र, धितो, पूंजी संरचना र अवस्थाको मूल्याङ्कन"
      >
        {canCreate && (
          <Link to="/loan/analysis5c/new" className="btn-primary">
            <Plus className="size-4" /> नयाँ ५ सि विश्लेषण दर्ता
          </Link>
        )}
      </PageHeader>

      {message.text && (
        <div
          role="status"
          aria-live="polite"
          className={`mb-4 flex items-center justify-between rounded-md p-3 text-sm ${message.type === 'ok'
            ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border border-red-200 bg-red-50 text-red-800'
            }`}
        >
          <span>{message.text}</span>
          <button
            type="button"
            onClick={() => setMessage({ type: '', text: '' })}
            className="text-xs font-semibold underline ml-3"
          >
            बन्द गर्नुहोस्
          </button>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              setPage(1);
            }}
            placeholder="सदस्य नं., ऋणी नाम, ऋण नं., उद्देश्य..."
            className="w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">सदस्य नं. / ऋणी नाम</th>
                <th className="px-4 py-3">ऋण नं. / उद्देश्य</th>
                <th className="px-4 py-3">फारम मिति</th>
                <th className="px-4 py-3">५ ‘सि’ प्राप्ताङ्क</th>
                <th className="px-4 py-3">कुल स्कोर / तह</th>
                {allBranches && <th className="px-4 py-3">शाखा</th>}
                <th className="px-4 py-3">स्थिति</th>
                <th className="px-4 py-3 text-right">कार्य</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={allBranches ? 8 : 7} className="px-4 py-8 text-center text-slate-400">
                    <span className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Processing...</span>
                  </td>
                </tr>
              ) : slice.length === 0 ? (
                <tr>
                  <td colSpan={allBranches ? 8 : 7} className="px-4 py-12 text-center">
                    <BarChart3 className="mx-auto size-10 text-slate-300" />
                    <p className="mt-2 font-medium text-slate-600">कुनै ५ सि विश्लेषण विवरण फेला परेन</p>
                    {canCreate && (
                      <Link to="/loan/analysis5c/new" className="btn-primary mt-3 inline-flex">
                        <Plus className="size-4" /> नयाँ ५ सि विश्लेषण थप्नुहोस्
                      </Link>
                    )}
                  </td>
                </tr>
              ) : (
                slice.map((row) => {
                  const decision = getDecisionForPercentage(row.Percentage);
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{row.BorrowerName || row.MemberName || '—'}</div>
                        <div className="text-xs text-slate-500">सदस्य नं: {convertToNepaliNumber(row.MemberNo)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">{row.LoanNo}</div>
                        <div className="text-xs text-slate-500">{row.LoanPurpose || '—'}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {row.EntryDate ? convertToNepaliNumber(row.EntryDate) : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <div className="flex flex-wrap gap-1">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5">क्षमता: {convertToNepaliNumber(formatScoreNum(row.CapacityScore))}/५०</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5">चरित्र: {convertToNepaliNumber(formatScoreNum(row.CharacterScore))}/३०</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5">धितो: {convertToNepaliNumber(formatScoreNum(row.CollateralScore))}/१०</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5">पूंजी: {convertToNepaliNumber(formatScoreNum(row.CapitalScore))}/५</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5">अवस्था: {convertToNepaliNumber(formatScoreNum(row.ConditionScore))}/५</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">
                          {convertToNepaliNumber(formatScoreNum(row.TotalScore))} / {convertToNepaliNumber(formatScoreNum(row.FullMarks || 100))}
                          <span className="ml-1.5 text-xs font-semibold text-slate-600">
                            ({convertToNepaliNumber(formatScoreNum(row.Percentage))}%)
                          </span>
                        </div>
                        <span className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[11px] font-medium ${decision.badgeClass}`}>
                          {decision.rangeLabel}
                        </span>
                      </td>
                      {allBranches && (
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {row.branch_name || row.BranchID || '—'}
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <StatusBadge status={row.ApprovedStatus === 1 ? 'APPROVED' : 'PENDING'} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/loan/analysis5c/${row.id}`}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            title="हेर्नुहोस्"
                          >
                            <Eye className="size-3.5" /> हेर्नुहोस्
                          </Link>
                          {row.can_edit && (
                            <Link
                              to={`/loan/analysis5c/edit/${row.id}`}
                              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              title="सम्पादन"
                            >
                              <Edit className="size-3.5" />
                            </Link>
                          )}
                          {row.ApprovedStatus === 1 && (
                            <Link
                              to={`/loan/analysis5c/${row.id}/print`}
                              className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                              title="प्रिन्ट गर्नुहोस्"
                            >
                              <Printer className="size-3.5" /> प्रिन्ट
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          total={filtered.length}
          onPageChange={setPage}
        />
      </div>
    </>
  );
}
