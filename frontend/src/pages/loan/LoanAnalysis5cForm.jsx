import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import {
  ArrowLeft,
  Save,
  Loader2,
  User,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import NepaliCalendar from '../../utils/NepaliCalendar';
import { convertToNepaliNumber, formatNepaliCurrency } from '../../utils/NepaliConverter';
import modDate from '../../utils/modDate';
import { NepaliInput } from '@itzsa/nepali-input';
import { loanAnalysis5cApi } from '../../api/loanAnalysis5c';
import { errorMessage } from '../../api/axios';
import {
  ANALYSIS_5C_CATEGORIES,
  DECISION_TIERS,
  computeAnalysis5c,
  createDefaultScores,
  formatScoreNum,
} from '../../constants/analysis5c';

const getVal = (e) => {
  if (typeof e === 'string' || typeof e === 'number') return String(e);
  if (e && e.target !== undefined) return e.target.value;
  return '';
};

const validationSchema = Yup.object({
  MemberNo: Yup.string().required('सदस्यता नं. आवश्यक छ'),
  LoanNo: Yup.string().required('ऋण नं. आवश्यक छ'),
});

function buildDefaultRemarks({
  MemberNo,
  BorrowerName,
  FullMarks,
  TotalScore,
  CollateralOwnerRelation,
  CollateralOwnerName,
  LoanPurpose,
}) {
  const mNo = MemberNo ? convertToNepaliNumber(MemberNo) : '__________';
  const bName = BorrowerName || '________________';
  const fMarks = convertToNepaliNumber(formatScoreNum(FullMarks || 100));
  const tScore = convertToNepaliNumber(formatScoreNum(TotalScore || 0));
  const rel = CollateralOwnerRelation || '__________';
  const owner = CollateralOwnerName || '________________';
  const purpose = LoanPurpose || 'घरायसी प्रयोजन';
  return `शेयर सदस्य नम्बर ${mNo} का ${bName} को ऋण मापन प्रतिवेदन हेर्दा निजले कूल स्कोर ${fMarks} मा ${tScore} स्कोर प्राप्त गर्नुभएको छ । निजको ${rel} श्री ${owner} नाममा रहेको जग्गा राखी ${purpose} को लागि ऋण लिन लाग्नुभएको हुँदा निजको जग्गा धितो ऋण माग निवेदन सिफारिसको लागि पेश गर्दैछु ।`;
}

export default function LoanAnalysis5cForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const currentUser = useSelector((s) => s.auth.user);

  const [members, setMembers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [enterprise, setEnterprise] = useState(null);
  const [loadingInit, setLoadingInit] = useState(true);
  const [loadingLoans, setLoadingLoans] = useState(false);
  const [loadingContext, setLoadingContext] = useState(false);
  const [remarksManuallyEdited, setRemarksManuallyEdited] = useState(false);
  const [serverError, setServerError] = useState('');

  const defaultStaff = currentUser?.nepaliName || currentUser?.name || '';
  const todayNp = modDate.getCurrentNepaliDate();

  const [initialValues, setInitialValues] = useState({
    MemberNo: '',
    LoanNo: '',
    EntryDate: todayNp,
    BorrowerName: '',
    LoanPurpose: '',
    LoanAmount: '',
    CollateralOwnerRelation: '',
    CollateralOwnerName: '',
    ScoresJson: createDefaultScores(),
    Remarks: '',
    RecommenderName: defaultStaff,
    RecommenderPost: 'ऋण विभाग प्रमुख',
    RecommenderDate: todayNp,
    ApproverName: '',
    ApproverPost: 'व्यवस्थापक',
    ApproverDate: todayNp,
  });

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const optRes = await loanAnalysis5cApi.members();
        if (!mounted) return;
        setMembers(optRes.members || []);
        if (optRes.enterprise) setEnterprise(optRes.enterprise);

        if (isEdit) {
          const data = await loanAnalysis5cApi.get(id);
          if (!mounted) return;
          const a = data.analysis5c;
          if (a) {
            if (data.enterprise) setEnterprise(data.enterprise);
            setInitialValues({
              MemberNo: a.MemberNo || '',
              LoanNo: a.LoanNo || '',
              EntryDate: a.EntryDate || todayNp,
              BorrowerName: a.BorrowerName || data.member?.FullName || '',
              LoanPurpose: a.LoanPurpose || data.loan?.LoanPurpose || '',
              LoanAmount: a.LoanAmount || data.loan?.LoanAmount || '',
              CollateralOwnerRelation: a.CollateralOwnerRelation || '',
              CollateralOwnerName: a.CollateralOwnerName || '',
              ScoresJson: { ...createDefaultScores(), ...(a.ScoresJson || {}) },
              Remarks: a.Remarks || '',
              RecommenderName: a.RecommenderName || defaultStaff,
              RecommenderPost: a.RecommenderPost || 'ऋण विभाग प्रमुख',
              RecommenderDate: a.RecommenderDate || a.EntryDate || todayNp,
              ApproverName: a.ApproverName || '',
              ApproverPost: a.ApproverPost || 'व्यवस्थापक',
              ApproverDate: a.ApproverDate || todayNp,
            });
            if (a.Remarks) setRemarksManuallyEdited(true);

            if (a.MemberNo) {
              const lList = await loanAnalysis5cApi.loansForMember(a.MemberNo);
              if (mounted) setLoans(lList.loans || lList || []);
            }
          }
        }
      } catch (err) {
        if (mounted) setServerError(errorMessage(err, 'प्रारम्भिक डाटा लोड गर्न सकिएन'));
      } finally {
        if (mounted) setLoadingInit(false);
      }
    };

    init();
    return () => { mounted = false; };
  }, [id, isEdit, defaultStaff, todayNp]);

  const handleMemberChange = async (memberNo, setValues, currentValues) => {
    setValues({
      ...currentValues,
      MemberNo: memberNo,
      LoanNo: '',
      BorrowerName: '',
      LoanPurpose: '',
      LoanAmount: '',
      CollateralOwnerRelation: '',
      CollateralOwnerName: '',
    });
    setLoans([]);

    if (!memberNo) return;
    setLoadingLoans(true);
    try {
      const res = await loanAnalysis5cApi.loansForMember(memberNo);
      setLoans(res.loans || []);
      if (res.member) {
        setValues((prev) => ({
          ...prev,
          MemberNo: memberNo,
          BorrowerName: res.member.FullName || '',
          CollateralOwnerRelation: '',
          CollateralOwnerName: '',
        }));
      }
    } catch (err) {
      setServerError(errorMessage(err, 'ऋण सूची लोड गर्न सकिएन'));
    } finally {
      setLoadingLoans(false);
    }
  };

  const handleLoanChange = async (loanNo, memberNo, setValues, currentValues) => {
    setValues({ ...currentValues, LoanNo: loanNo });
    if (!loanNo || !memberNo) return;
    setLoadingContext(true);
    try {
      const ctx = await loanAnalysis5cApi.context(memberNo, loanNo);
      if (ctx.enterprise) setEnterprise(ctx.enterprise);

      const mem = ctx.member || {};
      const loan = ctx.loan || {};
      const dhitos = ctx.dhitos || [];
      const staffs = ctx.staffs || [];

      const loanOfficer = staffs.find((s) => s.post?.includes('ऋण बिभाग प्रमुख') || s.post?.includes('ऋण विभाग प्रमुख'))?.name;
      const manager = staffs.find((s) => s.post?.includes('व्यवस्थापक'))?.name;

      const landDhito =
        dhitos.find((dhito) => String(dhito.DhitoType || '').trim().includes('जग्गा')) || {};
      const ownerName = landDhito.DhitoPerson || landDhito.OwnerName || landDhito.JaggaDhani || '';
      const ownerRelation = landDhito.DhitoPersonRelation || landDhito.OwnerRelation || '';

      const borrowerName = mem.FullName || currentValues.BorrowerName || '';
      const loanPurpose = loan.LoanPurpose || loan.LoanType || currentValues.LoanPurpose || '';
      const loanAmount = loan.LoanAmount || loan.SanctionedAmount || '';

      const computed = computeAnalysis5c(currentValues.ScoresJson);
      const autoRemarks = buildDefaultRemarks({
        MemberNo: memberNo,
        BorrowerName: borrowerName,
        FullMarks: computed.FullMarks,
        TotalScore: computed.TotalScore,
        CollateralOwnerRelation: ownerRelation,
        CollateralOwnerName: ownerName,
        LoanPurpose: loanPurpose,
      });

      setValues((prev) => ({
        ...prev,
        LoanNo: loanNo,
        BorrowerName: borrowerName,
        LoanPurpose: loanPurpose,
        LoanAmount: loanAmount ? String(loanAmount) : '',
        CollateralOwnerRelation: ownerRelation,
        CollateralOwnerName: ownerName,
        RecommenderName: loanOfficer || prev.RecommenderName || defaultStaff,
        ApproverName: manager || prev.ApproverName || '',
        Remarks: remarksManuallyEdited ? prev.Remarks : autoRemarks,
      }));
    } catch (err) {
      setServerError(errorMessage(err, 'ऋण विवरण लोड गर्न सकिएन'));
    } finally {
      setLoadingContext(false);
    }
  };

  if (loadingInit) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        <Loader2 className="mr-2 size-5 animate-spin text-brand-600" /> Processing...
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={isEdit ? '५ ‘सि’ विश्लेषण सम्पादन (Edit 5Cs Analysis)' : 'नयाँ ५ ‘सि’ विश्लेषण दर्ता (New 5Cs Analysis)'}
        subtitle="ऋण मापन प्रतिवेदन — ५ ‘सि’ का आधारमा अंक मूल्याङ्कन र सिफारिस फारम"
      >
        <Link to="/loan/analysis5c" className="btn-secondary">
          <ArrowLeft className="size-4" /> फर्कनुहोस्
        </Link>
      </PageHeader>

      {serverError && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {serverError}
        </div>
      )}

      <Formik
        enableReinitialize
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={async (values, { setSubmitting }) => {
          setServerError('');
          const computed = computeAnalysis5c(values.ScoresJson);

          if (computed.answeredCount < computed.totalItems) {
            setServerError(`कृपया सबै ${computed.totalItems} सूचकहरूको अंक चयन गर्नुहोस् (हाल ${computed.answeredCount} मात्र चयन भएको छ)।`);
            setSubmitting(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }

          const payload = {
            ...values,
            CapacityScore: computed.CapacityScore,
            CharacterScore: computed.CharacterScore,
            CollateralScore: computed.CollateralScore,
            CapitalScore: computed.CapitalScore,
            ConditionScore: computed.ConditionScore,
            FullMarks: computed.FullMarks,
            TotalScore: computed.TotalScore,
            Percentage: computed.Percentage,
            DecisionTier: computed.DecisionTier,
            DecisionText: computed.DecisionText,
          };

          try {
            const res = await loanAnalysis5cApi.save(payload, isEdit ? id : null);
            const targetId = isEdit ? id : res.id;
            navigate(`/loan/analysis5c/${targetId}`, {
              state: { message: res.message || '५ सि विश्लेषण सफलतापूर्वक सुरक्षित गरियो।' },
            });
          } catch (err) {
            setServerError(errorMessage(err, 'सुरक्षित गर्न सकिएन।'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, errors, touched, isSubmitting, setFieldValue, setValues }) => {
          const computed = computeAnalysis5c(values.ScoresJson);

          const updateScore = (itemKey, val) => {
            const nextScores = { ...values.ScoresJson, [itemKey]: val };
            const nextComputed = computeAnalysis5c(nextScores);
            setFieldValue('ScoresJson', nextScores);
            if (!remarksManuallyEdited) {
              setFieldValue(
                'Remarks',
                buildDefaultRemarks({
                  MemberNo: values.MemberNo,
                  BorrowerName: values.BorrowerName,
                  FullMarks: nextComputed.FullMarks,
                  TotalScore: nextComputed.TotalScore,
                  CollateralOwnerRelation: values.CollateralOwnerRelation,
                  CollateralOwnerName: values.CollateralOwnerName,
                  LoanPurpose: values.LoanPurpose,
                })
              );
            }
          };

          const fillCategoryBest = (cat) => {
            const bestVal = cat.options[0].value;
            const nextScores = { ...values.ScoresJson };
            cat.items.forEach((it) => {
              nextScores[it.key] = bestVal;
            });
            const nextComputed = computeAnalysis5c(nextScores);
            setFieldValue('ScoresJson', nextScores);
            if (!remarksManuallyEdited) {
              setFieldValue(
                'Remarks',
                buildDefaultRemarks({
                  MemberNo: values.MemberNo,
                  BorrowerName: values.BorrowerName,
                  FullMarks: nextComputed.FullMarks,
                  TotalScore: nextComputed.TotalScore,
                  CollateralOwnerRelation: values.CollateralOwnerRelation,
                  CollateralOwnerName: values.CollateralOwnerName,
                  LoanPurpose: values.LoanPurpose,
                })
              );
            }
          };

          return (
            <Form className="space-y-6">
              {/* Organization Header Banner */}
              {/* {enterprise?.CompanyName && (
                <div className="rounded-xl border border-slate-200 bg-white px-6 py-4 text-center shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900">{enterprise.CompanyName}</h2>
                  <p className="text-xs text-slate-600">
                    {enterprise.munvdc || ''}
                    {enterprise.wardno ? ` - ${convertToNepaliNumber(enterprise.wardno)}` : ''}
                    {enterprise.district ? `, ${enterprise.district}` : ''}
                  </p>
                  <div className="mt-1 text-[11px] text-slate-500">
                    {enterprise.contactno ? `फोन: ${enterprise.contactno}` : ''}
                    {enterprise.panno ? ` | प्यान नं: ${enterprise.panno}` : ''}
                    {enterprise.registerno ? ` | दर्ता नं: ${enterprise.registerno}` : ''}
                  </div>
                </div>
              )} */}

              {/* ── Section 1: Member & Loan Selection ── */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <User className="size-5 text-brand-600" />
                  <h3 className="text-base font-semibold text-slate-800">सदस्य तथा ऋण विवरण</h3>
                  {loadingContext && <Loader2 className="ml-2 size-4 animate-spin text-brand-600" />}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="label">सदस्यता नं. *</label>
                    <select
                      name="MemberNo"
                      disabled={isEdit}
                      value={values.MemberNo}
                      onChange={(e) => handleMemberChange(e.target.value, setValues, values)}
                      className="field"
                    >
                      <option value="">-- सदस्य छान्नुहोस् --</option>
                      {members.map((m) => (
                        <option key={m.MemberNo} value={m.MemberNo}>
                          {m.MemberNo} - {m.FullName}
                        </option>
                      ))}
                    </select>
                    {touched.MemberNo && errors.MemberNo && (
                      <p className="mt-1 text-xs text-red-500">{errors.MemberNo}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">ऋण नं. *</label>
                    <select
                      name="LoanNo"
                      disabled={isEdit || !values.MemberNo || loadingLoans}
                      value={values.LoanNo}
                      onChange={(e) => handleLoanChange(e.target.value, values.MemberNo, setValues, values)}
                      className="field"
                    >
                      <option value="">
                        {loadingLoans ? 'Processing...' : '-- ऋण नं. छान्नुहोस् --'}
                      </option>
                      {loans.map((l) => (
                        <option key={l.LoanNo} value={l.LoanNo}>
                          {l.LoanNo} ({l.LoanType || l.LoanPurpose || 'ऋण'})
                        </option>
                      ))}
                    </select>
                    {touched.LoanNo && errors.LoanNo && (
                      <p className="mt-1 text-xs text-red-500">{errors.LoanNo}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">फारम मिति (वि.सं.)</label>
                    <NepaliCalendar
                      value={values.EntryDate}
                      onChange={(date) => setFieldValue('EntryDate', date)}
                      width={180}
                    />
                  </div>

                  <div>
                    <label className="label">ऋण रकम (रु.)</label>
                    <input
                      type="text"
                      value={values.LoanAmount ? formatNepaliCurrency(values.LoanAmount) : ''}
                      readOnly
                      className="field bg-slate-50 text-slate-600"
                      placeholder="ऋण छान्दा स्वतः आउँछ"
                    />
                  </div>

                  <div>
                    <label className="label">ऋणीको नाम</label>
                    <NepaliInput
                      value={values.BorrowerName}
                      onChange={(e) => setFieldValue('BorrowerName', getVal(e))}
                      className="field"
                      placeholder="ऋणीको पूरा नाम"
                    />
                  </div>

                  <div>
                    <label className="label">ऋणको उद्देश्य</label>
                    <NepaliInput
                      value={values.LoanPurpose}
                      onChange={(e) => setFieldValue('LoanPurpose', getVal(e))}
                      className="field"
                      placeholder="जस्तै: घरायसी प्रयोजन"
                    />
                  </div>

                  <div>
                    <label className="label">जग्गा धनीसंगको नाता</label>
                    <NepaliInput
                      value={values.CollateralOwnerRelation}
                      onChange={(e) => setFieldValue('CollateralOwnerRelation', getVal(e))}
                      className="field"
                      placeholder="जस्तै: बाबु / स्वयं"
                    />
                  </div>

                  <div>
                    <label className="label">जग्गा धनीको नाम</label>
                    <NepaliInput
                      value={values.CollateralOwnerName}
                      onChange={(e) => setFieldValue('CollateralOwnerName', getVal(e))}
                      className="field"
                      placeholder="जग्गा धनीको नाम"
                    />
                  </div>
                </div>
              </div>

              {/* ── Sticky Live Score Bar ── */}
              <div className="sticky top-2 z-20 rounded-xl border border-slate-200 bg-white/95 p-4 shadow-md backdrop-blur">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    {ANALYSIS_5C_CATEGORIES.map((cat) => {
                      const c = computed.categories[cat.key];
                      return (
                        <div key={cat.key} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                          <span className="text-slate-500">{cat.shortTitle.split('(')[0].trim()}: </span>
                          <span className="font-bold text-slate-900">
                            {convertToNepaliNumber(formatScoreNum(c.obtained))}/{convertToNepaliNumber(formatScoreNum(c.applicableFull))}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-slate-500">
                        प्रगति: {convertToNepaliNumber(computed.answeredCount)} / {convertToNepaliNumber(computed.totalItems)} सूचक
                      </div>
                      <div className="text-base font-bold text-slate-900">
                        कूल प्राप्ताङ्क: {convertToNepaliNumber(formatScoreNum(computed.TotalScore))} / {convertToNepaliNumber(formatScoreNum(computed.FullMarks))}
                        <span className="ml-1.5 text-brand-700">({convertToNepaliNumber(formatScoreNum(computed.Percentage))}%)</span>
                      </div>
                    </div>
                    <span className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${computed.decision.badgeClass}`}>
                      {computed.decision.rangeLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* ── Section 2: All 5C Scoring Tables ── */}
              {ANALYSIS_5C_CATEGORIES.map((cat) => {
                const catStats = computed.categories[cat.key];
                return (
                  <div key={cat.key} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{cat.title}</h3>
                        <p className="text-xs text-slate-600">
                          जम्मा पुर्णाङ्क – {convertToNepaliNumber(formatScoreNum(catStats.applicableFull))} |{' '}
                          <span className="font-semibold text-brand-700">
                            जम्मा प्राप्ताङ्क – {convertToNepaliNumber(formatScoreNum(catStats.obtained))}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => fillCategoryBest(cat)}
                        className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        सबै ‘राम्रो’ ({cat.options[0].label}) चयन गर्नुहोस्
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-semibold text-slate-700">
                            <th className="px-4 py-2.5 text-left">योग्यताका आधारहरु</th>
                            {cat.options.map((opt) => (
                              <th key={opt.value} className="w-24 border-l border-slate-200 px-3 py-2 text-center">
                                <div className="text-sm font-bold text-slate-900">{opt.label}</div>
                                <div className="text-[11px] font-normal text-slate-500">{opt.subLabel}</div>
                              </th>
                            ))}
                            <th className="w-20 border-l border-slate-200 px-2 py-2 text-center text-[11px] font-normal text-slate-500">
                              असान्दर्भिक
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {cat.items.map((item) => {
                            const currentVal = values.ScoresJson[item.key];
                            const isNA = currentVal === 'NA';
                            return (
                              <tr key={item.key} className={`hover:bg-slate-50/70 ${isNA ? 'bg-slate-50 text-slate-400' : ''}`}>
                                <td className="px-4 py-2.5 text-slate-800">{item.text}</td>
                                {cat.options.map((opt, idx) => {
                                  const selected = !isNA && currentVal !== null && currentVal !== undefined && Math.abs(Number(currentVal) - opt.value) < 0.001;
                                  const activeStyle =
                                    idx === 0
                                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                      : idx === 1
                                        ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                                        : 'bg-rose-600 text-white border-rose-600 shadow-sm';
                                  return (
                                    <td key={opt.value} className="border-l border-slate-200 p-1.5 text-center">
                                      <button
                                        type="button"
                                        onClick={() => updateScore(item.key, opt.value)}
                                        className={`w-full rounded-md border py-1.5 text-sm font-bold transition-all ${selected
                                          ? activeStyle
                                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50'
                                          }`}
                                      >
                                        {opt.label}
                                      </button>
                                    </td>
                                  );
                                })}
                                <td className="border-l border-slate-200 p-1.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => updateScore(item.key, isNA ? null : 'NA')}
                                    className={`w-full rounded-md border py-1.5 text-xs font-medium transition-all ${isNA
                                      ? 'border-slate-700 bg-slate-700 text-white'
                                      : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                                      }`}
                                    title="असान्दर्भिक (N/A)"
                                  >
                                    N/A
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot>
                          <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold text-slate-800">
                            <td className="px-4 py-2.5 text-right">जम्मा</td>
                            {catStats.colSums.map((s, idx) => (
                              <td key={idx} className="border-l border-slate-200 px-3 py-2.5 text-center">
                                {s > 0 ? convertToNepaliNumber(formatScoreNum(s)) : '—'}
                              </td>
                            ))}
                            <td className="border-l border-slate-200 px-2 py-2.5 text-center text-brand-700">
                              {convertToNepaliNumber(formatScoreNum(catStats.obtained))}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                );
              })}

              {/* ── Section 3: Summary & Decision Matrix ── */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Summary Table */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex items-center gap-2">
                    <BarChart3 className="size-5 text-brand-600" />
                    <h3 className="text-sm font-bold text-slate-900">
                      ऋण मापन प्रतिवेदनका आधारमा ऋणीले प्राप्त गरेको प्राप्ताङ्क विवरण
                    </h3>
                  </div>
                  <table className="w-full border-collapse border border-slate-300 text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-semibold text-slate-700">
                        <th className="border border-slate-300 px-3 py-2 text-center">क्र.सं.</th>
                        <th className="border border-slate-300 px-3 py-2 text-left">ऋण मापन विवरण</th>
                        <th className="border border-slate-300 px-3 py-2 text-center">कुल प्राप्ताङ्क</th>
                        <th className="border border-slate-300 px-3 py-2 text-center">जम्मा प्राप्ताङ्क</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ANALYSIS_5C_CATEGORIES.map((cat, idx) => {
                        const c = computed.categories[cat.key];
                        return (
                          <tr key={cat.key}>
                            <td className="border border-slate-300 px-3 py-2 text-center">
                              {convertToNepaliNumber(idx + 1)}.
                            </td>
                            <td className="border border-slate-300 px-3 py-2">{cat.shortTitle}</td>
                            <td className="border border-slate-300 px-3 py-2 text-center">
                              {convertToNepaliNumber(formatScoreNum(c.applicableFull))}
                            </td>
                            <td className="border border-slate-300 px-3 py-2 text-center font-semibold">
                              {convertToNepaliNumber(formatScoreNum(c.obtained))}
                            </td>
                          </tr>
                        );
                      })}
                      <tr className="bg-slate-50 font-bold">
                        <td className="border border-slate-300 px-3 py-2" />
                        <td className="border border-slate-300 px-3 py-2">जम्मा (Total)</td>
                        <td className="border border-slate-300 px-3 py-2 text-center">
                          {convertToNepaliNumber(formatScoreNum(computed.FullMarks))}
                        </td>
                        <td className="border border-slate-300 px-3 py-2 text-center text-brand-700">
                          {convertToNepaliNumber(formatScoreNum(computed.TotalScore))} ({convertToNepaliNumber(formatScoreNum(computed.Percentage))}%)
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Decision Matrix */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex items-center gap-2">
                    {computed.Percentage <= 60 ? (
                      <AlertTriangle className="size-5 text-red-600" />
                    ) : (
                      <CheckCircle2 className="size-5 text-emerald-600" />
                    )}
                    <h3 className="text-sm font-bold text-slate-900">
                      कूल स्कोर तह र ऋण स्वीकृति सम्बन्धी निर्णय मापदण्ड
                    </h3>
                  </div>
                  <table className="w-full border-collapse border border-slate-300 text-xs">
                    <thead>
                      <tr className="bg-slate-50 font-semibold text-slate-700">
                        <th className="border border-slate-300 px-3 py-2 text-left">कूल स्कोर (प्रतिशत)</th>
                        <th className="border border-slate-300 px-3 py-2 text-left">निर्णय र आवश्यकता</th>
                      </tr>
                    </thead>
                    <tbody>
                      {DECISION_TIERS.map((tier) => {
                        const isMatch = tier.tier === computed.DecisionTier;
                        return (
                          <tr key={tier.tier} className={isMatch ? `${tier.rowHighlight} font-semibold` : ''}>
                            <td className="border border-slate-300 px-3 py-2 whitespace-nowrap">
                              {tier.rangeLabel}
                              {isMatch && (
                                <span className="ml-1.5 inline-block rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-white">
                                  हालको तह
                                </span>
                              )}
                            </td>
                            <td className="border border-slate-300 px-3 py-2">{tier.text}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ── Section 4: Evaluator Remarks & Signatures ── */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="label mb-0">मूल्याङ्कनकर्ताको राय, टिप्पणी तथा सिफारिश :</label>
                    <button
                      type="button"
                      onClick={() => {
                        setRemarksManuallyEdited(false);
                        setFieldValue(
                          'Remarks',
                          buildDefaultRemarks({
                            MemberNo: values.MemberNo,
                            BorrowerName: values.BorrowerName,
                            FullMarks: computed.FullMarks,
                            TotalScore: computed.TotalScore,
                            CollateralOwnerRelation: values.CollateralOwnerRelation,
                            CollateralOwnerName: values.CollateralOwnerName,
                            LoanPurpose: values.LoanPurpose,
                          })
                        );
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                    >
                      <RefreshCw className="size-3" /> स्वतः वाक्य तयार गर्नुहोस्
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={values.Remarks}
                    onChange={(e) => {
                      setRemarksManuallyEdited(true);
                      setFieldValue('Remarks', e.target.value);
                    }}
                    className="field"
                    placeholder="मूल्याङ्कनकर्ताको राय, टिप्पणी तथा सिफारिश लेख्नुहोस्..."
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 border-t border-slate-100 pt-4 md:grid-cols-2">
                  {/* Recommender */}
                  <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                    <h4 className="text-sm font-bold text-slate-800">परामर्शकर्ता</h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="label">नाम</label>
                        <NepaliInput
                          value={values.RecommenderName}
                          onChange={(e) => setFieldValue('RecommenderName', getVal(e))}
                          className="field h-9 text-sm"
                        />
                      </div>
                      <div>
                        <label className="label">पद</label>
                        <NepaliInput
                          value={values.RecommenderPost}
                          onChange={(e) => setFieldValue('RecommenderPost', getVal(e))}
                          className="field h-9 text-sm"
                        />
                      </div>
                      <div>
                        <label className="label">मिति</label>
                        <NepaliCalendar
                          value={values.RecommenderDate}
                          onChange={(date) => setFieldValue('RecommenderDate', date)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Approver */}
                  <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/50 p-4">
                    <h4 className="text-sm font-bold text-slate-800">प्रमाणित गर्ने</h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="label">नाम</label>
                        <NepaliInput
                          value={values.ApproverName}
                          onChange={(e) => setFieldValue('ApproverName', getVal(e))}
                          className="field h-9 text-sm"
                        />
                      </div>
                      <div>
                        <label className="label">पद</label>
                        <NepaliInput
                          value={values.ApproverPost}
                          onChange={(e) => setFieldValue('ApproverPost', getVal(e))}
                          className="field h-9 text-sm"
                        />
                      </div>
                      <div>
                        <label className="label">मिति</label>
                        <NepaliCalendar
                          value={values.ApproverDate}
                          onChange={(date) => setFieldValue('ApproverDate', date)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Footer */}
              <div className="flex items-center justify-end gap-3">
                <Link to="/loan/analysis5c" className="btn-secondary">
                  रद्द गर्नुहोस्
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                  {isEdit ? 'अद्यावधिक गर्नुहोस्' : 'सुरक्षित गर्नुहोस्'}
                </button>
              </div>
            </Form>
          );
        }}
      </Formik>
    </>
  );
}
