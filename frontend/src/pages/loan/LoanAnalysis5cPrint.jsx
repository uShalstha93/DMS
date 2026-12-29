import { Loader2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import BackLink from '../../components/BackLink';
import { ArrowLeft, Printer } from 'lucide-react';
import Analysis5cDocument from './Analysis5cDocument';
import { loanAnalysis5cApi } from '../../api/loanAnalysis5c';
import { errorMessage } from '../../api/axios';

export default function LoanAnalysis5cPrint() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loanAnalysis5cApi.get(id)
      .then(setData)
      .catch((e) => setError(errorMessage(e, 'विवरण प्राप्त गर्न सकिएन')))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <p className="flex items-center gap-2 p-4 text-sm text-slate-500"><Loader2 className="size-4 animate-spin" />Processing...</p>;
  if (error || !data) return <p className="p-4 text-sm text-stamp">{error || 'डाटा फेला परेन।'}</p>;

  const { analysis5c: a, enterprise: ent } = data;

  // Block printing if not approved
  if (!a.ApprovedStatus) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center space-y-4">
        <div className="rounded-full bg-amber-100 p-4">
          <Printer className="size-10 text-amber-500" />
        </div>
        <p className="text-lg font-semibold text-amber-700">यो ५ ‘सि’ विश्लेषण प्रतिवेदन अझै प्रमाणित/स्वीकृत भएको छैन।</p>
        <p className="text-sm text-slate-500">प्रमाणीकरण पश्चात मात्र यो प्रतिवेदन प्रिन्ट गर्न सकिन्छ।</p>
        <BackLink to={`/loan/analysis5c/${id}`} className="btn-secondary inline-flex items-center gap-2 mt-2">
          <ArrowLeft className="size-4" /> फर्कनुहोस्
        </BackLink>
      </div>
    );
  }

  return (
    <>
      {/* Top action bar - Hidden when printing */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <BackLink to={`/loan/analysis5c/${id}`} className="btn-secondary">
          <ArrowLeft className="size-4" /> फर्कनुहोस्
        </BackLink>
        <button
          type="button"
          onClick={handlePrint}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Printer className="size-4" /> प्रिन्ट गर्नुहोस् (Print A4)
        </button>
      </div>

      {/* Printable Sheet */}
      <div className="print-area mx-auto max-w-[210mm] bg-white p-8 text-black shadow-sm print:m-0 print:p-0 print:shadow-none">
        <style dangerouslySetInnerHTML={{
          __html: `
            @page {
              size: A4 portrait;
              margin: 12mm 12mm 12mm 12mm;
            }
            @media print {
              body {
                background: white !important;
                color: black !important;
              }
              .print\\:hidden {
                display: none !important;
              }
              .print-area {
                box-shadow: none !important;
                padding: 0 !important;
                margin: 0 !important;
                max-width: 100% !important;
              }
            }
          `
        }} />

        <Analysis5cDocument analysis5c={a} enterprise={ent} isPrint={true} />
      </div>
    </>
  );
}
