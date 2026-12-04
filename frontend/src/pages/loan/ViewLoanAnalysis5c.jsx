import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Check,
  Printer,
  Edit,
  Clock,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import Analysis5cDocument from './Analysis5cDocument';
import { loanAnalysis5cApi } from '../../api/loanAnalysis5c';
import { errorMessage } from '../../api/axios';
import { convertToNepaliNumber } from '../../utils/NepaliConverter';
import { date as formatDate } from '../../utils/format';
import { getDecisionForPercentage, formatScoreNum } from '../../constants/analysis5c';

export default function ViewLoanAnalysis5c() {
  const { id } = useParams();
  const user = useSelector((s) => s.auth.user);
  const canApprove = user?.permissions?.includes('loananalysis5c.approve');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const load = () => {
    loanAnalysis5cApi.get(id)
      .then(setData)
      .catch((e) => setMessage({ type: 'error', text: errorMessage(e, 'विवरण प्राप्त गर्न सकिएन') }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const approve = async () => {
    setBusy(true);
    try {
      await loanAnalysis5cApi.approve(id);
      setConfirming(false);
      setMessage({ type: 'ok', text: '५ सि विश्लेषण प्रतिवेदन सफलतापूर्वक प्रमाणित/स्वीकृत भयो।' });
      load();
    } catch (e) {
      setMessage({ type: 'error', text: errorMessage(e, 'स्वीकृत गर्न सकिएन') });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="p-4 text-sm text-slate-500">लोड हुँदैछ...</p>;
  if (message.type === 'error' && !data) return <p className="p-4 text-sm text-stamp">{message.text}</p>;
  if (!data) return null;

  const { analysis5c: a, member: mem, enterprise: ent, can_edit } = data;
  const isApproved = a.ApprovedStatus === 1;
  const decision = getDecisionForPercentage(a.Percentage);

  return (
    <>
      <PageHeader
        title={`५ ‘सि’ विश्लेषण: ${a.BorrowerName || mem?.FullName || a.MemberNo} (ऋण नं: ${a.LoanNo})`}
        subtitle="ऋण मापन प्रतिवेदन — प्राप्ताङ्क विवरण तथा स्वीकृति अवस्था"
      >
        <Link to="/loan/analysis5c" className="btn-secondary">
          <ArrowLeft className="size-4" /> फर्कनुहोस्
        </Link>
        {can_edit && (
          <Link to={`/loan/analysis5c/edit/${id}`} className="btn-secondary">
            <Edit className="size-4" /> सम्पादन
          </Link>
        )}
        {isApproved && (
          <Link to={`/loan/analysis5c/${id}/print`} className="btn-primary">
            <Printer className="size-4" /> A4 प्रिन्ट गर्नुहोस्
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

      {/* Main 2-column Grid: Left is Document Sample, Right is Score & Approval Status */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_22rem] gap-6 items-start">
        {/* ── Left Column: Document Sample ── */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <Analysis5cDocument analysis5c={a} enterprise={ent} isPrint={false} />
        </div>

        {/* ── Right Column: Score Summary & Approval Sidebar ── */}
        <div className="space-y-4 lg:sticky lg:top-4">
          {/* Score & Decision Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              ५ ‘सि’ प्राप्ताङ्क नतिजा
            </h3>

            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500">कूल प्राप्ताङ्क</span>
              <span className="text-xl font-bold text-slate-900">
                {convertToNepaliNumber(formatScoreNum(a.TotalScore))} / {convertToNepaliNumber(formatScoreNum(a.FullMarks || 100))}
                <span className="ml-1.5 text-sm font-semibold text-brand-700">
                  ({convertToNepaliNumber(formatScoreNum(a.Percentage))}%)
                </span>
              </span>
            </div>

            <div className={`rounded-lg border p-3 text-xs ${decision.badgeClass}`}>
              <div className="font-bold mb-1 flex items-center gap-1.5">
                {Number(a.Percentage) <= 60 ? (
                  <AlertTriangle className="size-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="size-4 shrink-0" />
                )}
                तह: {decision.rangeLabel}
              </div>
              <p className="leading-relaxed">{decision.text}</p>
            </div>
          </div>

          {/* Approval Status Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-sm font-bold text-slate-800">प्रमाणीकरण अवस्था</span>
              <StatusBadge status={isApproved ? 'APPROVED' : 'PENDING'} />
            </div>

            {isApproved ? (
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2 text-emerald-700 font-medium">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>यो प्रतिवेदन स्वीकृत/प्रमाणित भइसकेको छ।</span>
                </div>
                {a.ApprovedBy && (
                  <div>
                    <span className="text-slate-500">प्रमाणित गर्ने:</span>{' '}
                    <span className="font-semibold text-slate-800">{a.ApprovedBy}</span>
                  </div>
                )}
                {a.ApprovedAt && (
                  <div>
                    <span className="text-slate-500">प्रमाणित मिति:</span>{' '}
                    <span className="font-semibold text-slate-800">{formatDate(a.ApprovedAt)}</span>
                  </div>
                )}

                <div className="pt-2">
                  <Link
                    to={`/loan/analysis5c/${id}/print`}
                    className="btn-primary w-full justify-center"
                  >
                    <Printer className="size-4" /> A4 प्रिन्ट गर्नुहोस्
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-600">
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800">
                  <Clock className="size-4 shrink-0 mt-0.5" />
                  <span>
                    यो प्रतिवेदन हाल <strong>PENDING</strong> अवस्थामा छ। अधिकारप्राप्त अधिकारीबाट स्वीकृत भएपछि मात्र प्रिन्ट गर्न सकिनेछ।
                  </span>
                </div>

                {canApprove && (
                  !confirming ? (
                    <button
                      type="button"
                      onClick={() => setConfirming(true)}
                      className="btn-primary w-full justify-center"
                    >
                      <Check className="size-4" /> स्वीकृत / प्रमाणित गर्नुहोस्
                    </button>
                  ) : (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 space-y-2">
                      <p className="font-medium text-emerald-900">
                        {Number(a.Percentage) <= 60
                          ? 'सावधान: कूल स्कोर ६०% वा सोभन्दा कम छ। के तपाईं अझै स्वीकृत गर्न चाहनुहुन्छ?'
                          : 'के तपाईं यो ५ सि विश्लेषण प्रतिवेदन प्रमाणित गर्न चाहनुहुन्छ?'}
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={approve}
                          className="btn-primary flex-1 justify-center text-xs py-1.5"
                        >
                          {busy ? 'प्रक्रियामा...' : 'हो, प्रमाणित गर्नुहोस्'}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirming(false)}
                          className="btn-secondary text-xs py-1.5"
                        >
                          रद्द
                        </button>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}

            {/* Audit Footer */}
            <div className="border-t border-slate-100 pt-3 text-[11px] text-slate-500 space-y-1">
              <div>
                दर्ता गर्ने प्रयोगकर्ता:{' '}
                <span className="font-medium text-slate-700">{a.CreatedByName || '—'}</span>
              </div>
              {a.branch_name && (
                <div>
                  शाखा: <span className="font-medium text-slate-700">{a.branch_name}</span>
                </div>
              )}
              {a.Created_at && (
                <div>
                  सिर्जना मिति: <span className="font-medium text-slate-700">{formatDate(a.Created_at)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
