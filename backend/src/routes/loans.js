/**
 * Loan Detail routes  –  /api/loans
 *
 * Covers loandetail, dhitojamanidetail, and sakshidetail tables.
 *
 * ── Migration note ──────────────────────────────────────────────────────────
 * The existing loandetail table may be missing these columns. Run once:
 *
 *   ALTER TABLE loandetail
 *     ADD COLUMN ApprovedStatus tinyint(1) DEFAULT 0       AFTER HasSakshi,
 *     ADD COLUMN ApprovedBy     varchar(255) DEFAULT NULL  AFTER ApprovedStatus,
 *     ADD COLUMN CreatedBy      int          DEFAULT NULL  AFTER ApprovedBy;
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { Router } from 'express';
import { canAccessAllBranches, requirePermission } from '../middleware/authTenant.js';
import { wrap } from '../utils/asyncHandler.js';
import { notify, usersWithPermission } from '../utils/notify.js';

const router = Router();

// ── SQL fragments ────────────────────────────────────────────────────────────

const LIST_SELECT = `
  SELECT l.MemberNo, l.MemberName, l.LoanNo, l.LoanType, l.LoanAmount, l.LoanPurpose,
         l.ApprovedStatus, l.BranchID, l.EntryDate, b.name AS branch_name
    FROM loandetail l
    LEFT JOIN branches b ON b.code COLLATE utf8mb4_general_ci = l.BranchID`;

const DETAIL_SELECT = `
  SELECT l.*, b.name AS branch_name, u.name AS CreatedByName
    FROM loandetail l
    LEFT JOIN branches b ON b.code COLLATE utf8mb4_general_ci = l.BranchID
    LEFT JOIN users u ON u.id = l.CreatedBy`;

// ── Helpers ──────────────────────────────────────────────────────────────────

/** True when the authenticated user may see loans from every branch. */
const inScope = (user, loan) =>
  canAccessAllBranches(user) || loan.BranchID === user.branch.code;

/** Attach UI-permission flags to a loan row before sending it to the client. */
const withFlags = (user, loan) => ({
  ...loan,
  can_edit:   !loan.ApprovedStatus || user.permissions.includes('loan.approve'),
  can_delete: user.permissions.includes('loan.delete'),
});

/**
 * Fetch the full detail of a single loan (no dhito / sakshi arrays).
 * Returns undefined when not found.
 */
async function getLoan(db, loanNo) {
  const [rows] = await db.query(`${DETAIL_SELECT} WHERE l.LoanNo = ?`, [loanNo]);
  return rows[0];
}

/**
 * Generate the next LoanNo for a given branch code.
 * Format: {BranchCode}{6-digit-zero-padded-sequence}  e.g. BKT000001
 */
async function nextLoanNo(db, branchCode) {
  const [[{ last }]] = await db.query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(LoanNo, ?) AS UNSIGNED)), 0) AS last
       FROM loandetail WHERE BranchID = ? AND LoanNo LIKE ?`,
    [branchCode.length + 1, branchCode, `${branchCode}%`]
  );
  return `${branchCode}${String(last + 1).padStart(6, '0')}`;
}

// ── GET /  –  list ───────────────────────────────────────────────────────────

router.get('/', requirePermission('loan.view'), wrap(async (req, res) => {
  const where  = [];
  const params = [];

  if (!canAccessAllBranches(req.user)) {
    where.push('l.BranchID = ?');
    params.push(req.user.branch.code);
  }
  if (req.query.member) {
    where.push('l.MemberNo = ?');
    params.push(req.query.member);
  }
  if (req.query.status === 'PENDING') {
    where.push('(l.ApprovedStatus = 0 OR l.ApprovedStatus IS NULL)');
  }

  const [rows] = await req.db.query(
    `${LIST_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY l.ApprovedStatus ASC, l.EntryDate DESC`,
    params
  );
  res.json({ loans: rows.map((l) => withFlags(req.user, l)) });
}));

// ── GET /stats  –  counts (must be declared before /:loanNo) ─────────────────

router.get('/stats', wrap(async (req, res) => {
  const branchFilter = !canAccessAllBranches(req.user) ? req.user.branch.code : null;

  // 1. loandetail pending
  const lWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[lRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loandetail ${lWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 2. loanrequests pending
  const rWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[rRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loanrequests ${rWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 3. loanapplications pending
  const aWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[aRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loanapplications ${aWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 4. loanrules pending
  const ruleWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[ruleRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loanrules ${ruleWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 5. loanpratigyas pending
  const pratigyaWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[pratigyaRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loanpratigyas ${pratigyaWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 6. loanmanjurinaamas pending
  const manjurinaamaWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[manjurinaamaRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loanmanjurinaamas ${manjurinaamaWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 7. loanpariwarikswikritis pending
  const swikritiWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[swikritiRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loanpariwarikswikritis ${swikritiWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 8. loanbektigatjamanis pending
  const jamaniWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[jamaniRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loanbektigatjamanis ${jamaniWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 9. loandhitotamasuks pending
  const dhitoWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[dhitoRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loandhitotamasuks ${dhitoWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 10. loanpurposeofloans pending
  const purposeWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[purposeRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loanpurposeofloans ${purposeWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 11. loanmalpotapplications pending
  const malpotWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[malpotRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loanmalpotapplications ${malpotWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 12. loannaapisakhaapplications pending
  const naapiWhere = branchFilter ? 'WHERE BranchID = ?' : '';
  const [[naapiRow]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loannaapisakhaapplications ${naapiWhere}`,
    branchFilter ? [branchFilter] : []
  );

  // 13. loanpersonaltamasuks pending (safe if table not yet migrated)
  let personalTamasukRow = { total: 0, pending: 0 };
  try {
    const ptWhere = branchFilter ? 'WHERE BranchID = ?' : '';
    const [[ptRes]] = await req.db.query(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
         FROM loanpersonaltamasuks ${ptWhere}`,
      branchFilter ? [branchFilter] : []
    );
    personalTamasukRow = ptRes || personalTamasukRow;
  } catch { /* table may not be migrated yet */ }

  // 14. loananalysis5c pending (safe if table not yet migrated)
  let analysis5cRow = { total: 0, pending: 0 };
  try {
    const a5cWhere = branchFilter ? 'WHERE BranchID = ?' : '';
    const [[a5cRes]] = await req.db.query(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
         FROM loananalysis5c ${a5cWhere}`,
      branchFilter ? [branchFilter] : []
    );
    analysis5cRow = a5cRes || analysis5cRow;
  } catch { /* table may not be migrated yet */ }

  const pendingDetail = Number(lRow?.pending || 0);
  const pendingRequest = Number(rRow?.pending || 0);
  const pendingApplication = Number(aRow?.pending || 0);
  const pendingRule = Number(ruleRow?.pending || 0);
  const pendingPratigya = Number(pratigyaRow?.pending || 0);
  const pendingManjurinaama = Number(manjurinaamaRow?.pending || 0);
  const pendingPariwarikSwikriti = Number(swikritiRow?.pending || 0);
  const pendingBektigatJamani = Number(jamaniRow?.pending || 0);
  const pendingDhitoTamasuk = Number(dhitoRow?.pending || 0);
  const pendingLoanPurpose = Number(purposeRow?.pending || 0);
  const pendingMalpot = Number(malpotRow?.pending || 0);
  const pendingNaapiSakha = Number(naapiRow?.pending || 0);
  const pendingPersonalTamasuk = Number(personalTamasukRow?.pending || 0);
  const pendingAnalysis5c = Number(analysis5cRow?.pending || 0);
  const totalPending = pendingDetail + pendingRequest + pendingApplication + pendingRule + pendingPratigya + pendingManjurinaama + pendingPariwarikSwikriti + pendingBektigatJamani + pendingDhitoTamasuk + pendingLoanPurpose + pendingMalpot + pendingNaapiSakha + pendingPersonalTamasuk + pendingAnalysis5c;

  res.json({
    total: Number(lRow?.total || 0) + Number(rRow?.total || 0) + Number(aRow?.total || 0) + Number(ruleRow?.total || 0) + Number(pratigyaRow?.total || 0) + Number(manjurinaamaRow?.total || 0) + Number(swikritiRow?.total || 0) + Number(jamaniRow?.total || 0) + Number(dhitoRow?.total || 0) + Number(purposeRow?.total || 0) + Number(malpotRow?.total || 0) + Number(naapiRow?.total || 0) + Number(personalTamasukRow?.total || 0) + Number(analysis5cRow?.total || 0),
    pending: totalPending,
    pendingDetail,
    pendingRequest,
    pendingApplication,
    pendingRule,
    pendingPratigya,
    pendingManjurinaama,
    pendingPariwarikSwikriti,
    pendingBektigatJamani,
    pendingDhitoTamasuk,
    pendingLoanPurpose,
    pendingMalpot,
    pendingNaapiSakha,
    pendingPersonalTamasuk,
    pendingAnalysis5c,
  });
}));

// ── GET /dashboard-summary  –  KPI counts + recent loans & members ────────────
router.get('/dashboard-summary', wrap(async (req, res) => {
  const allBranches = canAccessAllBranches(req.user);
  const branchCode = req.user.branch?.code;
  const branchId = req.user.branch?.id;

  const approvalTables = [
    'loandetail',
    'loanrequests',
    'loanapplications',
    'loanrules',
    'loanpratigyas',
    'loanmanjurinaamas',
    'loanpariwarikswikritis',
    'loanbektigatjamanis',
    'loandhitotamasuks',
    'loanpersonaltamasuks',
    'loanpurposeofloans',
    'loanmalpotapplications',
    'loannaapisakhaapplications',
    'loananalysis5c',
  ];

  let awaitingApproval = 0;
  let approvedReadyToPrint = 0;

  // 1. Count pending & approved across all loan tables
  const whereBranch = allBranches ? '' : 'WHERE BranchID = ?';
  const branchParams = allBranches ? [] : [branchCode];
  for (const tbl of approvalTables) {
    try {
      const [[row]] = await req.db.query(
        `SELECT COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending,
                COALESCE(SUM(ApprovedStatus = 1), 0) AS approved
           FROM ${tbl} ${whereBranch}`,
        branchParams
      );
      awaitingApproval += Number(row?.pending || 0);
      // Only printable loan document tables are counted in Approved, ready to print
      if (tbl !== 'loandetail') {
        approvedReadyToPrint += Number(row?.approved || 0);
      }
    } catch { /* ignore if optional table not migrated yet */ }
  }

  // 2. Count members (total, pending, approved)
  const [[memberStats]] = await req.db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending,
            COALESCE(SUM(ApprovedStatus = 1), 0) AS approved
       FROM memberdetail ${whereBranch}`,
    branchParams
  );
  const totalMembers = Number(memberStats?.total || 0);
  awaitingApproval += Number(memberStats?.pending || 0);

  // 3. Count documents (pending, approved, rejected)
  const docWhere = [];
  const docParams = [];
  if (!allBranches) {
    docWhere.push('d.branch_id = ?');
    docParams.push(branchId);
  }
  if (!req.user.permissions.includes('document.view_all')) {
    docWhere.push('d.created_by = ?');
    docParams.push(req.user.id);
  }
  const docWhereClause = docWhere.length ? `WHERE ${docWhere.join(' AND ')}` : '';
  const [[docStats]] = await req.db.query(
    `SELECT COALESCE(SUM(d.status = 'PENDING'), 0) AS pending,
            COALESCE(SUM(d.status = 'APPROVED'), 0) AS approved,
            COALESCE(SUM(d.status = 'REJECTED'), 0) AS rejected
       FROM documents d ${docWhereClause}`,
    docParams
  );
  awaitingApproval += Number(docStats?.pending || 0);
  const rejected = Number(docStats?.rejected || 0);

  // 4. Total loans + recent registered loans
  const [[loanCountRow]] = await req.db.query(
    `SELECT COUNT(*) AS total FROM loandetail ${whereBranch}`,
    branchParams
  );
  const totalLoans = Number(loanCountRow?.total || 0);

  const [recentLoans] = await req.db.query(
    `SELECT l.LoanNo, l.MemberNo, l.MemberName, l.LoanType, l.LoanAmount,
            l.EntryDate, l.ApprovedStatus, l.BranchID, b.name AS branch_name
       FROM loandetail l
       LEFT JOIN branches b ON b.code COLLATE utf8mb4_general_ci = l.BranchID
      ${allBranches ? '' : 'WHERE l.BranchID = ?'}
      ORDER BY l.EntryDate DESC, l.LoanNo DESC
      LIMIT 8`,
    branchParams
  );

  // 5. Recent registered members
  const [recentMembers] = await req.db.query(
    `SELECT m.MemberNo, m.FullName, m.FullNameEng, m.MobileNo,
            m.MUNVDC, m.District, m.EntryDate, m.ApprovedStatus,
            m.BranchID, b.name AS branch_name
       FROM memberdetail m
       LEFT JOIN branches b ON b.code COLLATE utf8mb4_general_ci = m.BranchID
      ${allBranches ? '' : 'WHERE m.BranchID = ?'}
      ORDER BY m.EntryDate DESC, m.MemberNo DESC
      LIMIT 8`,
    branchParams
  );

  res.json({
    totalMembers,
    totalLoans,
    awaitingApproval,
    approvedReadyToPrint,
    rejected,
    recentLoans,
    recentMembers,
  });
}));

// ── GET /approved-documents  –  All verified & ready-to-print loan documents ──
router.get('/approved-documents', wrap(async (req, res) => {
  const allBranches = canAccessAllBranches(req.user);
  const branchCode = req.user.branch?.code;
  const q = String(req.query.q || '').trim();
  const docType = String(req.query.type || '').trim();

  const docSources = [
    { key: 'request', table: 'loanrequests', type: 'Loan Request', labelNe: 'ऋण माग फारम', printBase: '/loan/request/print', viewBase: '/loan/request' },
    { key: 'application', table: 'loanapplications', type: 'Loan Application', labelNe: 'कर्जा प्रस्ताव', printBase: '/loan/application/print', viewBase: '/loan/application' },
    { key: 'rules', table: 'loanrules', type: 'Loan Rules', labelNe: 'ऋण नियम तथा शर्त', printBase: '/loan/rules/print', viewBase: '/loan/rules' },
    { key: 'pratigya', table: 'loanpratigyas', type: 'Loan Pratigya', labelNe: 'प्रतिज्ञा पत्र', printBase: '/loan/pratigya/print', viewBase: '/loan/pratigya' },
    { key: 'manjurinaama', table: 'loanmanjurinaamas', type: 'Manjuri Naama', labelNe: 'मञ्जुरीनामा', printBase: '/loan/manjurinaama/print', viewBase: '/loan/manjurinaama' },
    { key: 'pariwarik', table: 'loanpariwarikswikritis', type: 'Pariwarik Swikriti', labelNe: 'पारिवारिक स्वीकृति', printBase: '/loan/pariwarik-swikriti/print', viewBase: '/loan/pariwarik-swikriti' },
    { key: 'jamani', table: 'loanbektigatjamanis', type: 'Bektigat Jamani', labelNe: 'व्यक्तिगत जमानी', printBase: '/loan/bektigat-jamani/print', viewBase: '/loan/bektigat-jamani' },
    { key: 'dhito_tamasuk', table: 'loandhitotamasuks', type: 'Dhito Tamasuk', labelNe: 'धितो तमसुक', printBase: '/loan/dhito-tamasuk/print', viewBase: '/loan/dhito-tamasuk' },
    { key: 'personal_tamasuk', table: 'loanpersonaltamasuks', type: 'Personal Tamasuk', labelNe: 'व्यक्तिगत तमसुक', printBase: '/loan/personal-tamasuk/print', viewBase: '/loan/personal-tamasuk' },
    { key: 'purpose', table: 'loanpurposeofloans', type: 'Purpose Of Loan', labelNe: 'ऋण सदुपयोग', printBase: '/loan/purpose/print', viewBase: '/loan/purpose' },
    { key: 'malpot', table: 'loanmalpotapplications', type: 'Malpot Application', labelNe: 'मालपोत निवेदन', printBase: '/loan/malpot-application/print', viewBase: '/loan/malpot-application' },
    { key: 'naapi', table: 'loannaapisakhaapplications', type: 'Naapi Saakha', labelNe: 'नापी शाखा', printBase: '/loan/naapi-saakha/print', viewBase: '/loan/naapi-saakha' },
    { key: 'analysis5c', table: 'loananalysis5c', type: '5C Analysis', labelNe: '५ सि विश्लेषण', printBase: '/loan/analysis5c/print', viewBase: '/loan/analysis5c' },
  ];

  const results = [];
  const targets = docType ? docSources.filter((s) => s.key === docType) : docSources;

  for (const src of targets) {
    try {
      const where = ['t.ApprovedStatus = 1'];
      const params = [];

      if (!allBranches) {
        where.push('t.BranchID = ?');
        params.push(branchCode);
      }

      if (q) {
        const like = `%${q}%`;
        where.push('(t.MemberNo LIKE ? OR t.LoanNo LIKE ? OR m.FullName LIKE ?)');
        params.push(like, like, like);
      }

      const [rows] = await req.db.query(
        `SELECT t.id, t.MemberNo, t.LoanNo, t.EntryDate, t.ApprovedBy, t.ApprovedAt, t.BranchID,
                m.FullName AS MemberName, b.name AS branch_name
           FROM ${src.table} t
           LEFT JOIN memberdetail m ON m.MemberNo COLLATE utf8mb4_general_ci = t.MemberNo COLLATE utf8mb4_general_ci
           LEFT JOIN branches b ON b.code COLLATE utf8mb4_general_ci = t.BranchID COLLATE utf8mb4_general_ci
          WHERE ${where.join(' AND ')}
          ORDER BY t.ApprovedAt DESC, t.id DESC
          LIMIT 50`,
        params
      );

      for (const r of rows) {
        results.push({
          uid: `${src.key}-${r.id}`,
          id: r.id,
          docKey: src.key,
          docType: src.type,
          docLabelNe: src.labelNe,
          MemberNo: r.MemberNo,
          MemberName: r.MemberName || '',
          LoanNo: r.LoanNo,
          EntryDate: r.EntryDate || '',
          ApprovedBy: r.ApprovedBy || '',
          ApprovedAt: r.ApprovedAt || null,
          BranchID: r.BranchID || '',
          branch_name: r.branch_name || '',
          printUrl: `${src.printBase}/${r.id}`,
          viewUrl: `${src.viewBase}/${r.id}`,
        });
      }
    } catch { /* ignore if optional table not migrated yet */ }
  }

  results.sort((a, b) => {
    const ta = a.ApprovedAt ? new Date(a.ApprovedAt).getTime() : 0;
    const tb = b.ApprovedAt ? new Date(b.ApprovedAt).getTime() : 0;
    if (tb !== ta) return tb - ta;
    return (b.id || 0) - (a.id || 0);
  });

  res.json({ documents: results });
}));

// ── GET /:loanNo  –  full detail ──────────────────────────────────────────────

router.get('/:loanNo', requirePermission('loan.view'), wrap(async (req, res) => {
  const loan = await getLoan(req.db, req.params.loanNo);
  if (!loan || !inScope(req.user, loan)) {
    return res.status(404).json({ message: 'Loan not found' });
  }

  // Fetch related records in parallel
  const [[dhitoRows], [sakshiRows]] = await Promise.all([
    req.db.query('SELECT * FROM dhitojamanidetail WHERE LoanNo = ?', [loan.LoanNo]),
    req.db.query('SELECT * FROM sakshidetail       WHERE LoanNo = ?', [loan.LoanNo]),
  ]);

  res.json({
    loan: withFlags(req.user, {
      ...loan,
      dhitoItems:  dhitoRows,
      sakshiItems: sakshiRows,
    }),
  });
}));

// ── POST /  –  create ────────────────────────────────────────────────────────

router.post('/', requirePermission('loan.create'), wrap(async (req, res) => {
  const body = req.body || {};

  // Resolve branch: branch-scoped users use their own branch; all-access users may pass branch_id
  let branch = req.user.branch;
  if (canAccessAllBranches(req.user) && body.branch_id) {
    const [rows] = await req.db.query(
      'SELECT id, code, name FROM branches WHERE id = ? AND is_active = 1',
      [Number(body.branch_id)]
    );
    if (!rows[0]) return res.status(422).json({ message: 'Choose an active branch' });
    branch = rows[0];
  }

  const conn = await req.db.getConnection();
  try {
    await conn.beginTransaction();

    // Auto-generate LoanNo (retry up to 3 times in case of a race duplicate)
    let loanNo = null;
    for (let attempt = 0; attempt < 3 && !loanNo; attempt++) {
      const candidate = await nextLoanNo(req.db, branch.code);
      try {
        await conn.query(
          `INSERT INTO loandetail
             (MemberNo, MemberName, BusinessPAN, LoanNo,
              HasBusiness, BusinessName, IncomeSource, IncomeSourceRs,
              LoanType, LoanPurpose, LoanAmount,
              HasRateOfInterest, RateOfInterest,
              LoanPeriodYear, LoanPeriodMonth, LoanKista,
              HasDepositJamani,
              JamaniMemberNo, JamaniName, JamaniGrandFatherName,
              JamaniFatherName, JamaniSpouseName,
              JamaniProvince, JamaniDistrict, JamaniVDCMUN,
              JamaniWardNo, JamaniDOB, JamaniType, JamaniTypeRs,
              HasDhitoJamani, HasSakshi,
              BranchID, EntryDate, CreatedBy)
           VALUES
             (?, ?, ?, ?,
              ?, ?, ?, ?,
              ?, ?, ?,
              ?, ?,
              ?, ?, ?,
              ?,
              ?, ?, ?,
              ?, ?,
              ?, ?, ?,
              ?, ?, ?, ?,
              ?, ?,
              ?, ?, ?)`,
          [
            body.MemberNo       || null,
            body.MemberName     || null,
            body.BusinessPAN    || null,
            candidate,
            body.HasBusiness    ? 1 : 0,
            body.BusinessName   || null,
            body.IncomeSource   || null,
            body.IncomeSourceRs || null,
            body.LoanType       || null,
            body.LoanPurpose    || null,
            body.LoanAmount     || null,
            body.HasRateOfInterest ? 1 : 0,
            body.RateOfInterest || null,
            body.LoanPeriodYear  || null,
            body.LoanPeriodMonth || null,
            body.LoanKista       || null,
            body.HasDepositJamani ? 1 : 0,
            body.JamaniMemberNo        || null,
            body.JamaniName            || null,
            body.JamaniGrandFatherName || null,
            body.JamaniFatherName      || null,
            body.JamaniSpouseName      || null,
            body.JamaniProvince        || null,
            body.JamaniDistrict        || null,
            body.JamaniVDCMUN          || null,
            body.JamaniWardNo          || null,
            body.JamaniDOB             || null,
            body.JamaniType            || null,
            body.JamaniTypeRs          || null,
            body.HasDhitoJamani ? 1 : 0,
            body.HasSakshi      ? 1 : 0,
            branch.code,
            body.EntryDate || null,
            req.user.id,
          ]
        );
        loanNo = candidate;
      } catch (e) {
        if (e.code !== 'ER_DUP_ENTRY') throw e; // race condition — try next number
      }
    }
    if (!loanNo) {
      await conn.rollback();
      return res.status(409).json({ message: 'Could not generate a loan number. Try again.' });
    }

    // Dhito jamani items
    if (body.HasDhitoJamani && Array.isArray(body.dhitoItems) && body.dhitoItems.length) {
      for (const item of body.dhitoItems) {
        await conn.query(
          `INSERT INTO dhitojamanidetail
             (MemberNo, LoanNo, DhitoPerson, DhitoPersonRelation, DhitoFather, DhitoSpouse,
              DhitoType, DhitoProvince, DhitoDistrict, DhitoVDCMUN,
              DhitoWardNo, DhitoBlockNo, DhitoKittaNo, DhitoArea, Remarks, BranchID)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            body.MemberNo          || null,
            loanNo,
            item.DhitoPerson       || null,
            item.DhitoPersonRelation || null,
            item.DhitoFather       || null,
            item.DhitoSpouse       || null,
            item.DhitoType         || null,
            item.DhitoProvince     || null,
            item.DhitoDistrict     || null,
            item.DhitoVDCMUN       || null,
            item.DhitoWardNo       || null,
            item.DhitoBlockNo      || null,
            item.DhitoKittaNo      || null,
            item.DhitoArea         || null,
            item.Remarks           || null,
            branch.code,
          ]
        );
      }
    }

    // Sakshi items
    if (body.HasSakshi && Array.isArray(body.sakshiItems) && body.sakshiItems.length) {
      for (const item of body.sakshiItems) {
        await conn.query(
          `INSERT INTO sakshidetail
             (MemberNo, LoanNo, SakshiPerson, SakshiProvince, SakshiDistrict,
              SakshiVDCMUN, SakshiWardNo, SakshiAge, BranchID)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            body.MemberNo          || null,
            loanNo,
            item.SakshiPerson      || null,
            item.SakshiProvince    || null,
            item.SakshiDistrict    || null,
            item.SakshiVDCMUN      || null,
            item.SakshiWardNo      || null,
            item.SakshiAge         || null,
            branch.code,
          ]
        );
      }
    }

    await conn.commit();
    const loan = await getLoan(req.db, loanNo);

    // Notify approvers
    try {
      const approverIds = await usersWithPermission(req.db, 'loan.approve', req.user.id, branch.code);
      if (approverIds.length > 0) {
        await notify(req.db, approverIds, {
          type: 'loan.submitted',
          title: 'नयाँ ऋण विवरण प्रमाणीकरणका लागि पेश भयो',
          body: `सदस्य नं. ${body.MemberNo} (ऋण नं. ${loanNo}) को ऋण विवरण पेश गरिएको छ।`,
          link: `/loan/detail/${loanNo}`,
        });
      }
    } catch (notifyErr) {
      console.error('Failed to notify loan approvers:', notifyErr);
    }

    res.status(201).json({ loan: withFlags(req.user, loan) });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}));

// ── PUT /:loanNo  –  update ───────────────────────────────────────────────────

router.put('/:loanNo', requirePermission('loan.edit'), wrap(async (req, res) => {
  const loan = await getLoan(req.db, req.params.loanNo);
  if (!loan || !inScope(req.user, loan)) {
    return res.status(404).json({ message: 'Loan not found' });
  }
  if (loan.ApprovedStatus && !req.user.permissions.includes('loan.approve')) {
    return res.status(403).json({ message: 'An approved loan can only be changed by someone who can approve loans' });
  }

  const body = req.body || {};
  const conn = await req.db.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      `UPDATE loandetail SET
         MemberNo = ?, MemberName = ?, BusinessPAN = ?,
         HasBusiness = ?, BusinessName = ?, IncomeSource = ?, IncomeSourceRs = ?,
         LoanType = ?, LoanPurpose = ?, LoanAmount = ?,
         HasRateOfInterest = ?, RateOfInterest = ?,
         LoanPeriodYear = ?, LoanPeriodMonth = ?, LoanKista = ?,
         HasDepositJamani = ?,
         JamaniMemberNo = ?, JamaniName = ?, JamaniGrandFatherName = ?,
         JamaniFatherName = ?, JamaniSpouseName = ?,
         JamaniProvince = ?, JamaniDistrict = ?, JamaniVDCMUN = ?,
         JamaniWardNo = ?, JamaniDOB = ?, JamaniType = ?, JamaniTypeRs = ?,
         HasDhitoJamani = ?, HasSakshi = ?,
         EntryDate = ?
       WHERE LoanNo = ?`,
      [
        body.MemberNo       || null,
        body.MemberName     || null,
        body.BusinessPAN    || null,
        body.HasBusiness    ? 1 : 0,
        body.BusinessName   || null,
        body.IncomeSource   || null,
        body.IncomeSourceRs || null,
        body.LoanType       || null,
        body.LoanPurpose    || null,
        body.LoanAmount     || null,
        body.HasRateOfInterest ? 1 : 0,
        body.RateOfInterest    || null,
        body.LoanPeriodYear    || null,
        body.LoanPeriodMonth   || null,
        body.LoanKista         || null,
        body.HasDepositJamani  ? 1 : 0,
        body.JamaniMemberNo        || null,
        body.JamaniName            || null,
        body.JamaniGrandFatherName || null,
        body.JamaniFatherName      || null,
        body.JamaniSpouseName      || null,
        body.JamaniProvince        || null,
        body.JamaniDistrict        || null,
        body.JamaniVDCMUN          || null,
        body.JamaniWardNo          || null,
        body.JamaniDOB             || null,
        body.JamaniType            || null,
        body.JamaniTypeRs          || null,
        body.HasDhitoJamani ? 1 : 0,
        body.HasSakshi      ? 1 : 0,
        body.EntryDate      || null,
        loan.LoanNo,
      ]
    );

    // Replace dhito records
    await conn.query('DELETE FROM dhitojamanidetail WHERE LoanNo = ?', [loan.LoanNo]);
    if (body.HasDhitoJamani && Array.isArray(body.dhitoItems) && body.dhitoItems.length) {
      for (const item of body.dhitoItems) {
        await conn.query(
          `INSERT INTO dhitojamanidetail
             (MemberNo, LoanNo, DhitoPerson, DhitoPersonRelation, DhitoFather, DhitoSpouse,
              DhitoType, DhitoProvince, DhitoDistrict, DhitoVDCMUN,
              DhitoWardNo, DhitoBlockNo, DhitoKittaNo, DhitoArea, Remarks, BranchID)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            body.MemberNo || loan.MemberNo || null,
            loan.LoanNo,
            item.DhitoPerson    || null,
            item.DhitoPersonRelation || null,
            item.DhitoFather    || null,
            item.DhitoSpouse    || null,
            item.DhitoType      || null,
            item.DhitoProvince  || null,
            item.DhitoDistrict  || null,
            item.DhitoVDCMUN    || null,
            item.DhitoWardNo    || null,
            item.DhitoBlockNo   || null,
            item.DhitoKittaNo   || null,
            item.DhitoArea      || null,
            item.Remarks        || null,
            loan.BranchID,
          ]
        );
      }
    }

    // Replace sakshi records
    await conn.query('DELETE FROM sakshidetail WHERE LoanNo = ?', [loan.LoanNo]);
    if (body.HasSakshi && Array.isArray(body.sakshiItems) && body.sakshiItems.length) {
      for (const item of body.sakshiItems) {
        await conn.query(
          `INSERT INTO sakshidetail
             (MemberNo, LoanNo, SakshiPerson, SakshiProvince, SakshiDistrict,
              SakshiVDCMUN, SakshiWardNo, SakshiAge, BranchID)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            body.MemberNo || loan.MemberNo || null,
            loan.LoanNo,
            item.SakshiPerson   || null,
            item.SakshiProvince || null,
            item.SakshiDistrict || null,
            item.SakshiVDCMUN   || null,
            item.SakshiWardNo   || null,
            item.SakshiAge      || null,
            loan.BranchID,
          ]
        );
      }
    }

    await conn.commit();
    const updated = await getLoan(req.db, loan.LoanNo);
    res.json({ loan: withFlags(req.user, updated) });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}));

// ── POST /:loanNo/approve ─────────────────────────────────────────────────────

router.post('/:loanNo/approve', requirePermission('loan.approve'), wrap(async (req, res) => {
  const loan = await getLoan(req.db, req.params.loanNo);
  if (!loan || !inScope(req.user, loan)) {
    return res.status(404).json({ message: 'Loan not found' });
  }
  if (loan.ApprovedStatus === 1) {
    return res.status(409).json({ message: 'This loan is already approved' });
  }

  const approverName = req.user.nepaliName || req.user.name;
  await req.db.query(
    'UPDATE loandetail SET ApprovedStatus = 1, ApprovedBy = ? WHERE LoanNo = ?',
    [approverName, loan.LoanNo]
  );

  // Notify creator
  if (loan.CreatedBy) {
    try {
      await notify(req.db, [loan.CreatedBy], {
        type: 'loan.approved',
        title: 'ऋण विवरण प्रमाणित भयो',
        body: `सदस्य नं. ${loan.MemberNo} (ऋण नं. ${loan.LoanNo}) को ऋण विवरण ${approverName} द्वारा प्रमाणित गरिएको छ।`,
        link: `/loan/detail/${loan.LoanNo}`,
      });
    } catch (notifyErr) {
      console.error('Failed to notify loan creator:', notifyErr);
    }
  }

  const updated = await getLoan(req.db, loan.LoanNo);
  res.json({ loan: withFlags(req.user, updated) });
}));

// ── DELETE /:loanNo ───────────────────────────────────────────────────────────

router.delete('/:loanNo', requirePermission('loan.delete'), wrap(async (req, res) => {
  const loan = await getLoan(req.db, req.params.loanNo);
  if (!loan || !inScope(req.user, loan)) {
    return res.status(404).json({ message: 'Loan not found' });
  }

  const conn = await req.db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM dhitojamanidetail WHERE LoanNo = ?', [loan.LoanNo]);
    await conn.query('DELETE FROM sakshidetail       WHERE LoanNo = ?', [loan.LoanNo]);
    await conn.query('DELETE FROM loandetail          WHERE LoanNo = ?', [loan.LoanNo]);
    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}));

export default router;
