// 5Cs Analysis (५ 'सि' विश्लेषण / ऋण मापन प्रतिवेदन) Criteria & Scoring Helpers

export const ANALYSIS_5C_CATEGORIES = [
  {
    key: 'capacity',
    scoreField: 'CapacityScore',
    title: 'तिर्न सक्ने क्षमता (Capacity to pay = 50)',
    shortTitle: 'तिर्न सक्ने क्षमता (Capacity to pay)',
    maxTotal: 50,
    maxTotalNepali: '५०',
    options: [
      { value: 5, label: '५', subLabel: 'राम्रो' },
      { value: 3, label: '३', subLabel: 'ठिकै' },
      { value: 1, label: '१', subLabel: 'कमजोर' },
    ],
    items: [
      { key: 'cap_1', text: '१. स्थायी पेशा (५ वर्ष भन्दा माथिको छ, ५ वर्ष भन्दा कमको छ, अल्पकालिन छ)' },
      { key: 'cap_2', text: '२. आम्दानीको स्रोतको नियमितता (दैनिक/मासिक/बार्षिक)' },
      { key: 'cap_3', text: '३. आम्दानी र ऋणको किस्ता अवधिसंग तालमेल (राम्रो छ/ठिक छ/सामान्य छ)' },
      { key: 'cap_4', text: '४. पेशा/व्यवसायको आम्दानी र ऋणको अवधिसंग तालमेल (राम्रो छ/ठिक छ/सामान्य छ)' },
      { key: 'cap_5', text: '५. ऋणको सदुपयोगिता कस्तो हुने देखिन्छ (राम्रो छ/ठिक छ/सामान्य छ)' },
      { key: 'cap_6', text: '६. ऋणको सदुपयोगीताले कमाईको अवस्था (राम्रो छ/ठिक छ/सामान्य छ)' },
      { key: 'cap_7', text: '७. व्यवसाय वृद्दि तथा आर्थिक अबस्थाको वृद्दि (राम्रो छ/ठिक छ/सामान्य छ)' },
      { key: 'cap_8', text: '८. व्यवसायको बजारको अवस्था (राम्रो छ/ठिक छ/सामान्य छ)' },
      { key: 'cap_9', text: '९. अन्य क्षेत्रबाट ऋण प्राप्त गरेको अवस्था (छैन/ठिकै छ/धेरै छ)' },
      { key: 'cap_10', text: '१०. आम्दानी र खर्चमा खुद बचतको अवस्था (राम्रो छ/ठिक छ/सामान्य छ)' },
    ],
  },
  {
    key: 'character',
    scoreField: 'CharacterScore',
    title: 'चरित्र (Character) = 30',
    shortTitle: 'चरित्र (Character)',
    maxTotal: 30,
    maxTotalNepali: '३०',
    options: [
      { value: 3, label: '३', subLabel: 'राम्रो' },
      { value: 2, label: '२', subLabel: 'ठिकै' },
      { value: 1, label: '१', subLabel: 'कमजोर' },
    ],
    items: [
      { key: 'char_1', text: '१. संस्थामा ऋण असुलीको बानी र अभिलेख (नियमित/ठिकै/थाहा छैन)' },
      { key: 'char_2', text: '२. अन्य संघ संस्थाको ऋण तिर्ने बानी (राम्रो/ठिकै/थाहा छैन)' },
      { key: 'char_3', text: '३. समाजमा आर्थिक व्यवहार (राम्रो/ठिकै/सामान्य)' },
      { key: 'char_4', text: '४. सामाजिक इज्जत र प्रतिष्ठा (राम्रो/ठिकै/सामान्य)' },
      { key: 'char_5', text: '५. बसोवासको अवस्था (स्थायी रुपमा/अस्थायी/टाढा बस्छ)' },
      { key: 'char_6', text: '६. घर परिवार र समाजमा मानविय समन्ध (राम्रो/ठिकै/सामान्य)' },
      { key: 'char_7', text: '७. व्यक्तिगत नैतिक चरित्रको अवस्था (असल/ठिकै/सामान्य)' },
      { key: 'char_8', text: '८. खान पानको अवस्था (असल/ठिकै/सामान्य)' },
      { key: 'char_9', text: '९. ऋणसंग डराउने अवस्था (डराउंछ/सामान्य डराउंछ/डराउंदैन)' },
      { key: 'char_10', text: '१०. आर्थिक रुपमा वृद्दिको अवस्था (राम्रो/ठिकै/सामान्य)' },
    ],
  },
  {
    key: 'collateral',
    scoreField: 'CollateralScore',
    title: 'धितो (Collateral) = 10',
    shortTitle: 'धितो (Collateral)',
    maxTotal: 10,
    maxTotalNepali: '१०',
    options: [
      { value: 2, label: '२', subLabel: 'राम्रो' },
      { value: 1, label: '१', subLabel: 'ठिकै' },
      { value: 0.5, label: '०.५', subLabel: 'कमजोर' },
    ],
    items: [
      { key: 'col_1', text: '१. धितो विक्री गर्न सक्ने अवस्था (सजिलैसंग/ठीकैसंग/सकिदैन)' },
      { key: 'col_2', text: '२. ऋणको परिमाण र धितो मुल्यको अवस्था (ऋण भन्दा धेरै/ठिकै/कम)' },
      { key: 'col_3', text: '३. धितोको स्वामित्वको अवस्था (ऋणी स्वयंको/परिवारको/अरुकै)' },
      { key: 'col_4', text: '४. धितोको अवस्थिति (सडक विजुली भएको/सडक मात्र भएको/केहि नभएको)' },
      { key: 'col_5', text: '५. धितो जग्गाको अवस्था र सुरक्षा (सुरक्षित घडेरी/सुरक्षित खेती/खोला किनार)' },
    ],
  },
  {
    key: 'capital',
    scoreField: 'CapitalScore',
    title: 'पूंजी संरचना (Capital Status) = 5',
    shortTitle: 'पुंजी संरचना (Capital Status)',
    maxTotal: 5,
    maxTotalNepali: '५',
    options: [
      { value: 1, label: '१', subLabel: 'राम्रो' },
      { value: 0.5, label: '०.५', subLabel: 'ठिकै' },
      { value: 0.25, label: '०.२५', subLabel: 'कमजोर' },
    ],
    items: [
      { key: 'capst_1', text: '१. नियमित रुपमा शेयर बचत प्राप्तिको अवस्था (नियमित/कहिले कहिँ ढिलो/अनियमित)' },
      { key: 'capst_2', text: '२. संस्थामा शेयर र बचतको वृद्दिको अवस्था (राम्रो/ठिकै/स्थीर)' },
      { key: 'capst_3', text: '३. नगद परिचालनको अवस्था (दैनिक/कहिलेकाँही/खेलाउदैन)' },
      { key: 'capst_4', text: '४. व्यक्तिगत सम्पति र आम्दानीबाट ऋण असुलिको अवस्था (हुन सक्छ/सम्भावना छ/सक्दैन)' },
      { key: 'capst_5', text: '५. सम्पतिको स्वामित्वको अवस्था (आफ्नै स्वामित्व/संगोलको/छैन)' },
    ],
  },
  {
    key: 'condition',
    scoreField: 'ConditionScore',
    title: 'अवस्था (Condition) = 5',
    shortTitle: 'अवस्था (Condition)',
    maxTotal: 5,
    maxTotalNepali: '५',
    options: [
      { value: 1, label: '१', subLabel: 'राम्रो' },
      { value: 0.5, label: '०.५', subLabel: 'ठिकै' },
      { value: 0.25, label: '०.२५', subLabel: 'कमजोर' },
    ],
    items: [
      { key: 'cond_1', text: '१. मौसमले परियोजनामा पार्ने प्रभाव (पार्दैन/अलिअलि पार्छ/पुरै पार्छ)' },
      { key: 'cond_2', text: '२. उत्पादनको बजार अवस्था (उत्पादनले सजिलै बजार पाउने/अलिअलि मात्र पाउने/उत्पादनले सजिलै बजार नपाउने)' },
      { key: 'cond_3', text: '३. परियोजनाको कानुनी मान्यता (कानुनी मान्यता छ/छैन/कानुन बिपरित)' },
      { key: 'cond_4', text: '४. परियोजनालाई बन्द, हड्तालले प्रभाव पार्ने स्थिति (पर्दैन/अलिअलि/अत्यधिक)' },
      { key: 'cond_5', text: '५. परियोजना संचालनमा ऋणीको हैसियत, भूमिका र दायित्व (प्रमुख भूमिका/सहायक भूमिका/नाममात्रको भूमिका)' },
    ],
  },
];

export const DECISION_TIERS = [
  {
    tier: 'REJECT',
    min: 0,
    max: 60,
    rangeLabel: '६०% वा सोभन्दा तल',
    text: 'स्वीकृति नगर्ने किनकि यस्तो ऋणहरु अशुलहुने सम्भावना नै हुदैन ।',
    badgeClass: 'bg-red-100 text-red-800 border-red-200',
    rowHighlight: 'bg-red-50',
  },
  {
    tier: 'CONDITIONAL_STRICT',
    min: 60.0001,
    max: 80,
    rangeLabel: '६१% देखि ८०% सम्म',
    text: 'स्वीकृति गर्ने तर धितो अनिवार्य जमानी अनिवार्य नियमित वा अनिवार्य बचत गरी रहेको हुनु पार्ने र छिटो छिटो सुपरिवेक्षण गर्नु पर्ने ।',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    rowHighlight: 'bg-amber-50',
  },
  {
    tier: 'CONDITIONAL_COLLATERAL',
    min: 80.0001,
    max: 90,
    rangeLabel: '८१% देखि ९०% सम्म',
    text: 'स्वीकृत गर्ने तर कुनै न कुनै धितो चाहिने र दिगो सुपरिवेक्षण हुनु पर्ने ।',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
    rowHighlight: 'bg-sky-50',
  },
  {
    tier: 'UNSECURED_ELIGIBLE',
    min: 90.0001,
    max: 100,
    rangeLabel: '९१% देखि १००% सम्म',
    text: 'धितो सहित वा वेगर पनि स्वीकृत गर्न सकिने । (असल ऋणी पहिचान मापदण्ड तयार गरेर मात्र)',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    rowHighlight: 'bg-emerald-50',
  },
];

export function getDecisionForPercentage(pct) {
  const n = Number(pct || 0);
  if (n <= 60) return DECISION_TIERS[0];
  if (n <= 80) return DECISION_TIERS[1];
  if (n <= 90) return DECISION_TIERS[2];
  return DECISION_TIERS[3];
}

export function createDefaultScores() {
  const scores = {};
  ANALYSIS_5C_CATEGORIES.forEach((cat) => {
    cat.items.forEach((item) => {
      scores[item.key] = null;
    });
  });
  return scores;
}

export function formatScoreNum(val) {
  if (val === null || val === undefined || val === '') return '';
  const num = Number(val);
  if (Number.isNaN(num)) return '';
  return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(2)));
}

export function computeAnalysis5c(scores = {}) {
  const categories = {};
  let totalScore = 0;
  let fullMarks = 0;
  let answeredCount = 0;
  let totalItems = 0;

  ANALYSIS_5C_CATEGORIES.forEach((cat) => {
    let obtained = 0;
    let applicableFull = 0;
    const colSums = [0, 0, 0];
    const maxOpt = cat.options[0].value;

    cat.items.forEach((item) => {
      totalItems += 1;
      const raw = scores[item.key];
      if (raw === 'NA') {
        // Excluded from full marks per form note
        answeredCount += 1;
        return;
      }
      applicableFull += maxOpt;
      if (raw !== null && raw !== undefined && raw !== '') {
        const val = Number(raw);
        if (!Number.isNaN(val)) {
          obtained += val;
          answeredCount += 1;
          cat.options.forEach((opt, idx) => {
            if (Math.abs(val - opt.value) < 0.001) {
              colSums[idx] += val;
            }
          });
        }
      }
    });

    obtained = Number(obtained.toFixed(2));
    applicableFull = Number(applicableFull.toFixed(2));

    categories[cat.key] = {
      obtained,
      applicableFull,
      colSums: colSums.map((c) => Number(c.toFixed(2))),
    };

    totalScore += obtained;
    fullMarks += applicableFull;
  });

  totalScore = Number(totalScore.toFixed(2));
  fullMarks = Number(fullMarks.toFixed(2));
  const percentage = fullMarks > 0 ? Number(((totalScore / fullMarks) * 100).toFixed(2)) : 0;
  const decision = getDecisionForPercentage(percentage);

  return {
    categories,
    CapacityScore: categories.capacity.obtained,
    CharacterScore: categories.character.obtained,
    CollateralScore: categories.collateral.obtained,
    CapitalScore: categories.capital.obtained,
    ConditionScore: categories.condition.obtained,
    FullMarks: fullMarks,
    TotalScore: totalScore,
    Percentage: percentage,
    DecisionTier: decision.tier,
    DecisionText: decision.text,
    decision,
    answeredCount,
    totalItems,
  };
}
