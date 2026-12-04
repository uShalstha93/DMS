import React from 'react';
import { convertToNepaliNumber } from '../../utils/NepaliConverter';
import {
  ANALYSIS_5C_CATEGORIES,
  DECISION_TIERS,
  computeAnalysis5c,
  formatScoreNum,
} from '../../constants/analysis5c';

export default function Analysis5cDocument({ analysis5c, enterprise, isPrint = false }) {
  const a = analysis5c || {};
  const ent = enterprise || {};
  const scores = a.ScoresJson || {};
  const computed = computeAnalysis5c(scores);

  const borderCls = isPrint ? 'border-black' : 'border-slate-400';
  const headerBgCls = isPrint ? 'bg-gray-100' : 'bg-slate-100';

  return (
    <div className={isPrint ? 'text-[10pt] leading-snug text-black' : 'text-[13px] leading-relaxed text-slate-900'}>
      {/* Organization Header */}
      <div className={`text-center pb-3 border-b ${isPrint ? 'border-black mb-4' : 'border-slate-300 mb-5'}`}>
        <h1 className="text-xl font-bold tracking-wide">
          {ent?.CompanyName || ent?.companyname || 'सहकारी संस्था लि.'}
        </h1>
        <p className="text-sm font-medium mt-0.5">
          {ent?.munvdc || ''}
          {ent?.wardno ? ` - ${convertToNepaliNumber(ent.wardno)}` : ''}
          {ent?.district ? `, ${ent.district}` : ''}
          {ent?.province ? `, ${ent.province}` : ''}
        </p>
        {(ent?.contactno || ent?.panno || ent?.registerno || ent?.email) && (
          <div className="text-xs mt-0.5">
            {ent?.contactno ? `फोन नं: ${convertToNepaliNumber(ent.contactno)}` : ''}
            {ent?.panno ? `${ent?.contactno ? ' | ' : ''}प्यान नं: ${convertToNepaliNumber(ent.panno)}` : ''}
            {ent?.registerno ? `${ent?.contactno || ent?.panno ? ' | ' : ''}दर्ता नं: ${convertToNepaliNumber(ent.registerno)}` : ''}
            {ent?.email ? ` | इमेल: ${ent.email}` : ''}
          </div>
        )}
      </div>

      {/* Document Title */}
      <div className="text-center mb-4">
        <h2 className="text-base font-bold">५ ‘सि’ विश्लेषण (5Cs ANALYSIS) फारम</h2>
        <div className="text-sm font-semibold">(ऋण मापन प्रतिवेदन)</div>
      </div>

      {/* MemberNo & Loan Purpose Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-sm font-semibold">
        <div>
          सदस्यता नं: <span className="font-bold">{convertToNepaliNumber(a.MemberNo) || '—'}</span>
          {a.BorrowerName ? <span className="ml-3 font-normal">({a.BorrowerName})</span> : null}
        </div>
        <div>
          ऋणको उदेश्य: <span className="font-bold">{a.LoanPurpose || '—'}</span>
        </div>
      </div>

      {/* 5C Category Tables */}
      <div className="space-y-4">
        {ANALYSIS_5C_CATEGORIES.map((cat) => {
          const catStats = computed.categories[cat.key];
          return (
            <div key={cat.key} className="break-inside-avoid">
              <div className="font-bold text-sm mb-1">{cat.title}</div>
              <table className={`w-full border-collapse border ${borderCls} text-xs`}>
                <thead>
                  <tr className={headerBgCls}>
                    <th rowSpan={2} className={`border ${borderCls} px-2 py-1 text-left align-middle`}>
                      योग्यताका आधारहरु
                    </th>
                    {cat.options.map((opt) => (
                      <th key={opt.value} className={`w-14 border ${borderCls} px-1.5 py-1 text-center font-bold`}>
                        {opt.label}
                      </th>
                    ))}
                  </tr>
                  <tr className={headerBgCls}>
                    {cat.options.map((opt) => (
                      <th key={opt.value} className={`w-14 border ${borderCls} px-1.5 py-0.5 text-center font-semibold`}>
                        {opt.subLabel}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cat.items.map((item) => {
                    const raw = scores[item.key];
                    const isNA = raw === 'NA';
                    const numVal = !isNA && raw !== null && raw !== undefined && raw !== '' ? Number(raw) : null;
                    return (
                      <tr key={item.key}>
                        <td className={`border ${borderCls} px-2 py-1`}>
                          {item.text}
                          {isNA && <span className="ml-2 italic text-[10px]">(असान्दर्भिक)</span>}
                        </td>
                        {cat.options.map((opt) => {
                          const matched = numVal !== null && Math.abs(numVal - opt.value) < 0.001;
                          return (
                            <td
                              key={opt.value}
                              className={`border ${borderCls} px-1.5 py-1 text-center font-bold`}
                            >
                              {matched ? opt.label : ''}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                  <tr className={`font-bold ${headerBgCls}`}>
                    <td className={`border ${borderCls} px-2 py-1 text-left`}>जम्मा</td>
                    {catStats.colSums.map((sum, idx) => (
                      <td key={idx} className={`border ${borderCls} px-1.5 py-1 text-center`}>
                        {sum > 0 ? convertToNepaliNumber(formatScoreNum(sum)) : ''}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
              <div className="mt-1 text-xs font-semibold space-y-0.5">
                <div>जम्मा पुर्णाङ्क – {convertToNepaliNumber(formatScoreNum(catStats.applicableFull))}</div>
                <div>जम्मा प्राप्ताङ्क – {convertToNepaliNumber(formatScoreNum(catStats.obtained))}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Table */}
      <div className="mt-5 break-inside-avoid">
        <div className="font-bold text-sm mb-1.5">
          ऋण मापन प्रतिवेदनका आधारमा ऋणीले प्राप्त गरेको प्राप्ताङ्क विवरण
        </div>
        <table className={`w-full border-collapse border ${borderCls} text-xs`}>
          <thead>
            <tr className={headerBgCls}>
              <th className={`w-12 border ${borderCls} px-2 py-1 text-center`}>क्र.सं.</th>
              <th className={`border ${borderCls} px-2 py-1 text-left`}>ऋण मापन विवरण</th>
              <th className={`w-28 border ${borderCls} px-2 py-1 text-center`}>कुल प्राप्ताङ्क</th>
              <th className={`w-28 border ${borderCls} px-2 py-1 text-center`}>जम्मा प्राप्ताङ्क</th>
            </tr>
          </thead>
          <tbody>
            {ANALYSIS_5C_CATEGORIES.map((cat, idx) => {
              const catStats = computed.categories[cat.key];
              return (
                <tr key={cat.key}>
                  <td className={`border ${borderCls} px-2 py-1 text-center`}>
                    {convertToNepaliNumber(idx + 1)}.
                  </td>
                  <td className={`border ${borderCls} px-2 py-1`}>{cat.shortTitle}</td>
                  <td className={`border ${borderCls} px-2 py-1 text-center`}>
                    {convertToNepaliNumber(formatScoreNum(catStats.applicableFull))}
                  </td>
                  <td className={`border ${borderCls} px-2 py-1 text-center font-bold`}>
                    {convertToNepaliNumber(formatScoreNum(catStats.obtained))}
                  </td>
                </tr>
              );
            })}
            <tr className={`font-bold ${headerBgCls}`}>
              <td className={`border ${borderCls} px-2 py-1`} />
              <td className={`border ${borderCls} px-2 py-1`}>जम्मा (Total)</td>
              <td className={`border ${borderCls} px-2 py-1 text-center`}>
                {convertToNepaliNumber(formatScoreNum(computed.FullMarks))}
              </td>
              <td className={`border ${borderCls} px-2 py-1 text-center`}>
                {convertToNepaliNumber(formatScoreNum(computed.TotalScore))}
                {computed.FullMarks !== 100
                  ? ` (${convertToNepaliNumber(formatScoreNum(computed.Percentage))}%)`
                  : ''}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Note & Decision Matrix */}
      <div className="mt-4 break-inside-avoid text-xs space-y-2">
        <p className="text-justify">
          <span className="font-bold">नोट:-</span> व्यवसायिक प्रयोजन बाहेकका ऋणका लागि केहि सूचकहरु असान्दर्भिक हुने हुदा त्यसलाई प्रयोजनमा नल्याउने र सोको सट्टामा त्यसकै तल माथिको सूचकलाई बढी अंक भार दिएर कूल स्कोर १०० बनाउने वा कूल स्कोर घटी बनाई नम्बर दिएमा कूल स्कोरलाई प्रतिशतमा निकाल्ने ।
        </p>
        <p className="font-semibold">
          कूल प्राप्ताङ्क स्कोर = ५ सि का आधारमा प्राप्त कूल स्कोर तह र सोको आधारमा ऋण स्वीकृति समन्धि कारबाही गर्ने ।
        </p>

        <table className={`w-full border-collapse border ${borderCls} text-xs`}>
          <thead>
            <tr className={headerBgCls}>
              <th className={`w-44 border ${borderCls} px-2 py-1 text-left`}>कूल स्कोर (प्रतिशत)</th>
              <th className={`border ${borderCls} px-2 py-1 text-left`}>निर्णय र आवश्यकता</th>
            </tr>
          </thead>
          <tbody>
            {DECISION_TIERS.map((tier) => {
              const isMatch = tier.tier === computed.DecisionTier;
              return (
                <tr
                  key={tier.tier}
                  className={isMatch ? (isPrint ? 'bg-gray-100 font-bold' : `${tier.rowHighlight} font-semibold`) : ''}
                >
                  <td className={`border ${borderCls} px-2 py-1`}>{tier.rangeLabel}</td>
                  <td className={`border ${borderCls} px-2 py-1`}>{tier.text}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Evaluator Remarks */}
      <div className="mt-5 break-inside-avoid text-xs space-y-1">
        <div className="font-bold underline">मूल्याङ्कनकर्ताको राय, टिप्पणी तथा सिफारिश :</div>
        <p className="text-justify leading-relaxed">{a.Remarks || '—'}</p>
      </div>

      {/* Signatures */}
      <div className="mt-8 break-inside-avoid grid grid-cols-2 gap-8 text-xs">
        <div className="space-y-1">
          <div className="font-bold">परामर्शकर्ता</div>
          <div className="pt-4">दस्तखत : ________________________</div>
          <div>नाम: {a.RecommenderName || '........................'}</div>
          <div>पद: {a.RecommenderPost || 'ऋण विभाग प्रमुख'}</div>
          <div>मिति: {a.RecommenderDate ? convertToNepaliNumber(a.RecommenderDate) : (a.EntryDate ? convertToNepaliNumber(a.EntryDate) : '................')}</div>
        </div>
        <div className="space-y-1 pl-6">
          <div className="font-bold">प्रमाणित गर्ने</div>
          <div className="pt-4">दस्तखत : ________________________</div>
          <div>नाम: {a.ApproverName || a.ApprovedBy || '........................'}</div>
          <div>पद: {a.ApproverPost || 'व्यवस्थापक'}</div>
          <div>मिति: {a.ApproverDate ? convertToNepaliNumber(a.ApproverDate) : '................'}</div>
        </div>
      </div>
    </div>
  );
}
