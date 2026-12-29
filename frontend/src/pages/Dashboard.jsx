import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { loansApi } from '../api/loans';
import { selectCan } from '../store/authSlice';
import { date } from '../utils/format';
import { Plus } from 'lucide-react';

export default function Dashboard() {
  const user = useSelector((s) => s.auth.user);
  const canCreateLoan = useSelector(selectCan('loan.create'));
  const canCreateMember = useSelector(selectCan('membership.create'));
  const canViewLoans = useSelector(selectCan('loan.view'));
  const canViewMembers = useSelector(selectCan('membership.view'));
  const allBranches = useSelector(selectCan('branch.access_all'));

  const [summary, setSummary] = useState({
    totalMembers: 0,
    totalLoans: 0,
    awaitingApproval: 0,
    approvedReadyToPrint: 0,
    rejected: 0,
    recentLoans: [],
    recentMembers: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    loansApi
      .dashboardSummary()
      .then((res) => {
        if (alive && res) setSummary(res);
      })
      .catch(() => { })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, []);

  const figures = [
    { label: 'Registered Members', value: summary.totalMembers, tone: 'text-ink' },
    { label: 'Registered Loans', value: summary.totalLoans, tone: 'text-ink' },
    { label: 'Awaiting approval', value: summary.awaitingApproval, tone: 'text-amber' },
    { label: 'Approved, ready to print', value: summary.approvedReadyToPrint, tone: 'text-ledger-dark' },
    { label: 'Rejected', value: summary.rejected, tone: 'text-stamp' },
  ];

  const { recentLoans = [], recentMembers = [] } = summary;
  const head = 'px-4 py-3 font-medium';

  return (
    <>
      <PageHeader
        title={`Welcome, ${user?.name?.split(' ')[0] || ''}`}
        subtitle="Overview of registered members, loans, and document approvals."
      >
        {canCreateMember && (
          <Link to="/membership/new" className="btn-primary">
            <Plus size={16} />नयाँ सदस्य दर्ता
          </Link>
        )}
        {canCreateLoan && (
          <Link to="/loan/detail/new" className="btn-primary">
            <Plus size={16} />नयाँ ऋण दर्ता
          </Link>
        )}
      </PageHeader>

      {/* KPI Figures */}
      <div className="panel mb-8 grid grid-cols-2 divide-y divide-rule sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
        {figures.map((f) => (
          <div key={f.label} className="p-5">
            <p className={`text-3xl font-semibold tabular-nums ${f.tone}`}>
              {loading ? '—' : f.value}
            </p>
            <p className="mt-1 text-sm text-slate-600">{f.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Registered Loans */}
      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-700">Recent Registered Loans</h2>
          {canViewLoans && (
            <Link to="/loan/detail" className="text-sm font-medium text-ledger hover:underline">
              See all
            </Link>
          )}
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Processing loans…</p>
        ) : recentLoans.length === 0 ? (
          <div className="panel px-6 py-8 text-center text-sm text-slate-500">
            No registered loans yet.
          </div>
        ) : (
          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-rule bg-paper text-slate-600">
                <tr>
                  <th className={head}>ऋण नं.</th>
                  <th className={head}>सदस्य</th>
                  <th className={head}>ऋण प्रकार</th>
                  <th className={head}>रकम</th>
                  {allBranches && <th className={head}>शाखा</th>}
                  <th className={head}>दर्ता मिति</th>
                  <th className={head}>स्थिति</th>
                </tr>
              </thead>
              <tbody>
                {recentLoans.map((l) => (
                  <tr key={l.LoanNo} className="border-b border-rule last:border-0 hover:bg-paper/60">
                    <td className="px-4 py-3 font-medium tabular-nums">
                      {canViewLoans ? (
                        <Link to={`/loan/detail/${l.LoanNo}`} className="text-ledger hover:underline">
                          {l.LoanNo}
                        </Link>
                      ) : (
                        l.LoanNo
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{l.MemberName || '—'}</div>
                      <div className="text-xs text-slate-500">सदस्य नं: {l.MemberNo}</div>
                    </td>
                    <td className="px-4 py-3">{l.LoanType || '—'}</td>
                    <td className="px-4 py-3 tabular-nums font-medium">
                      {l.LoanAmount ? `रु. ${l.LoanAmount}` : '—'}
                    </td>
                    {allBranches && (
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {l.branch_name || l.BranchID || '—'}
                      </td>
                    )}
                    <td className="px-4 py-3 text-xs font-mono text-slate-600">
                      {date(l.EntryDate) || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={l.ApprovedStatus === 1 ? 'APPROVED' : 'PENDING'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Registered Members */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-700">Recent Registered Members</h2>
          {canViewMembers && (
            <Link to="/membership" className="text-sm font-medium text-ledger hover:underline">
              See all
            </Link>
          )}
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Processing members…</p>
        ) : recentMembers.length === 0 ? (
          <div className="panel px-6 py-8 text-center text-sm text-slate-500">
            No registered members yet.
          </div>
        ) : (
          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-rule bg-paper text-slate-600">
                <tr>
                  <th className={head}>सदस्य नं.</th>
                  <th className={head}>नाम</th>
                  <th className={head}>मोबाइल</th>
                  <th className={head}>ठेगाना</th>
                  {allBranches && <th className={head}>शाखा</th>}
                  <th className={head}>दर्ता मिति</th>
                  <th className={head}>स्थिति</th>
                </tr>
              </thead>
              <tbody>
                {recentMembers.map((m) => (
                  <tr key={m.MemberNo} className="border-b border-rule last:border-0 hover:bg-paper/60">
                    <td className="px-4 py-3 font-medium tabular-nums">
                      {canViewMembers ? (
                        <Link to={`/membership/${m.MemberNo}`} className="text-ledger hover:underline">
                          {m.MemberNo}
                        </Link>
                      ) : (
                        m.MemberNo
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{m.FullName || '—'}</div>
                      {m.FullNameEng && <div className="text-xs text-slate-500">{m.FullNameEng}</div>}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{m.MobileNo || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {[m.MUNVDC, m.District].filter(Boolean).join(', ') || '—'}
                    </td>
                    {allBranches && (
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {m.branch_name || m.BranchID || '—'}
                      </td>
                    )}
                    <td className="px-4 py-3 text-xs font-mono text-slate-600">
                      {date(m.EntryDate) || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={m.ApprovedStatus === 1 ? 'APPROVED' : 'PENDING'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
