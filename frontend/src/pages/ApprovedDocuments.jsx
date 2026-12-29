import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search, Printer, Eye, FileCheck2, FileText } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { loansApi } from '../api/loans';
import { errorMessage } from '../api/axios';
import { selectCan } from '../store/authSlice';
import { convertToNepaliNumber } from '../utils/NepaliConverter';
import { date as formatDate } from '../utils/format';

const PER_PAGE = 15;

const DOC_TYPE_OPTIONS = [
  { key: '', label: 'सबै कागजात (All Types)' },
  { key: 'request', label: 'ऋण माग फारम (Loan Request)' },
  { key: 'application', label: 'कर्जा प्रस्ताव (Loan Application)' },
  { key: 'rules', label: 'ऋण नियम तथा शर्त (Loan Rules)' },
  { key: 'pratigya', label: 'प्रतिज्ञा पत्र (Loan Pratigya)' },
  { key: 'manjurinaama', label: 'मञ्जुरीनामा (Manjuri Naama)' },
  { key: 'pariwarik', label: 'पारिवारिक स्वीकृति (Pariwarik Swikriti)' },
  { key: 'jamani', label: 'व्यक्तिगत जमानी (Bektigat Jamani)' },
  { key: 'dhito_tamasuk', label: 'धितो तमसुक (Dhito Tamasuk)' },
  { key: 'personal_tamasuk', label: 'व्यक्तिगत तमसुक (Personal Tamasuk)' },
  { key: 'purpose', label: 'ऋण सदुपयोग (Purpose Of Loan)' },
  { key: 'malpot', label: 'मालपोत निवेदन (Malpot Application)' },
  { key: 'naapi', label: 'नापी शाखा (Naapi Saakha)' },
  { key: 'analysis5c', label: '५ सि विश्लेषण (5C Analysis)' },
];

export default function ApprovedDocuments() {
  const allBranches = useSelector(selectCan('branch.access_all'));

  const [documents, setDocuments] = useState([]);
  const [query, setQuery] = useState('');
  const [docType, setDocType] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback((q, type) => {
    setLoading(true);
    setError('');
    loansApi
      .approvedDocuments({ q: q.trim() || undefined, type: type || undefined })
      .then((list) => setDocuments(Array.isArray(list) ? list : []))
      .catch((e) => setError(errorMessage(e, 'प्रमाणित कागजातहरू लोड गर्न सकिएन।')))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      load(query, docType);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, docType, load]);

  const totalPages = Math.max(1, Math.ceil(documents.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const slice = documents.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  return (
    <>
      <PageHeader
        title="कागजातहरू (Approved Documents)"
        subtitle="प्रमाणित भई प्रिन्टका लागि तयार रहेका सबै ऋण कागजातहरू खोज्नुहोस् र प्रिन्ट गर्नुहोस्"
      >
        <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
          <FileCheck2 className="size-4" />
          <span>कुल तयार कागजात: {convertToNepaliNumber(documents.length)}</span>
        </div>
      </PageHeader>

      {error && (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[260px] max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="सदस्य नं., सदस्यको नाम, वा ऋण नं. खोज्नुहोस्..."
            className="w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        <select
          value={docType}
          onChange={(e) => setDocType(e.target.value)}
          className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          {DOC_TYPE_OPTIONS.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">कागजातको प्रकार</th>
                <th className="px-4 py-3">सदस्य नं. / नाम</th>
                <th className="px-4 py-3">ऋण नं.</th>
                <th className="px-4 py-3">फारम मिति</th>
                <th className="px-4 py-3">प्रमाणित गर्ने</th>
                {allBranches && <th className="px-4 py-3">शाखा</th>}
                <th className="px-4 py-3">स्थिति</th>
                <th className="px-4 py-3 text-right">प्रिन्ट / कार्य</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={allBranches ? 8 : 7} className="px-4 py-8 text-center text-slate-400">
                    लोड हुँदैछ...
                  </td>
                </tr>
              ) : slice.length === 0 ? (
                <tr>
                  <td colSpan={allBranches ? 8 : 7} className="px-4 py-12 text-center">
                    <FileText className="mx-auto size-10 text-slate-300" />
                    <p className="mt-2 font-medium text-slate-600">
                      प्रिन्टका लागि तयार कुनै प्रमाणित कागजात फेला परेन।
                    </p>
                  </td>
                </tr>
              ) : (
                slice.map((doc) => (
                  <tr key={doc.uid} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{doc.docLabelNe}</div>
                      <div className="text-xs text-slate-500">{doc.docType}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{doc.MemberName || '—'}</div>
                      <div className="text-xs text-slate-500">
                        सदस्य नं: {convertToNepaliNumber(doc.MemberNo)}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium tabular-nums text-slate-800">
                      {doc.LoanNo}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-slate-600">
                      {doc.EntryDate ? convertToNepaliNumber(doc.EntryDate) : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div className="font-medium text-slate-800">{doc.ApprovedBy || '—'}</div>
                      {doc.ApprovedAt && (
                        <div className="text-[11px] text-slate-400">{formatDate(doc.ApprovedAt)}</div>
                      )}
                    </td>
                    {allBranches && (
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {doc.branch_name || doc.BranchID || '—'}
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <StatusBadge status="APPROVED" />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={doc.viewUrl}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          title="हेर्नुहोस्"
                        >
                          <Eye className="size-3.5" /> हेर्नुहोस्
                        </Link>
                        <Link
                          to={doc.printUrl}
                          className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          title="प्रिन्ट गर्नुहोस्"
                        >
                          <Printer className="size-3.5" /> प्रिन्ट
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={currentPage}
          setPage={setPage}
          total={documents.length}
          perPage={PER_PAGE}
          summary={`Showing ${currentPage} of ${totalPages}`}
        />
      </div>
    </>
  );
}
