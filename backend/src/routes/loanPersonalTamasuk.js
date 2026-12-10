import { Router } from 'express';
import { pool } from '../db.js';
import { authenticate, canAccessAllBranches, requirePermission } from '../middleware/auth.js';
import { wrap } from '../utils/asyncHandler.js';
import { notify, usersWithPermission } from '../utils/notify.js';

const router = Router();
router.use(authenticate);

const LIST_SELECT = `
  SELECT lpt.id, lpt.MemberNo, lpt.LoanNo, lpt.EntryDate,
         lpt.BorrowerName, lpt.LoanPurpose, lpt.LoanAmount,
         lpt.JamaniName, lpt.JamaniMemberNo, lpt.JamaniAddress, lpt.JamaniAmount,
         lpt.LoanBhibhagPramukh, lpt.Byabasthapak, lpt.StaffName,
         lpt.ApprovedStatus, lpt.ApprovedBy, lpt.ApprovedAt, lpt.BranchID,
         m.FullName AS MemberName, l.LoanType,
         b.name AS branch_name
    FROM loanpersonaltamasuks lpt
    LEFT JOIN memberdetail m ON m.MemberNo COLLATE utf8mb4_general_ci = lpt.MemberNo COLLATE utf8mb4_general_ci
    LEFT JOIN loandetail l ON l.LoanNo COLLATE utf8mb4_general_ci = lpt.LoanNo COLLATE utf8mb4_general_ci
    LEFT JOIN branches b ON b.code COLLATE utf8mb4_general_ci = lpt.BranchID COLLATE utf8mb4_general_ci`;

const inScope = (user, item) =>
  canAccessAllBranches(user) || item.BranchID === user.branch?.code;

const withFlags = (user, item) => ({
  ...item,
  can_edit: !item.ApprovedStatus || user.permissions.includes('loanpersonaltamasuk.approve'),
  can_delete: user.permissions.includes('loanpersonaltamasuk.delete'),
});

function buildDepositJamaniList(loan) {
  if (!loan) return [];
  const hasJamani = loan.HasDepositJamani === 1 || loan.HasDepositJamani === true || loan.JamaniName || loan.JamaniMemberNo;
  if (!hasJamani) return [];
  const addr = [
    loan.JamaniDistrict,
    loan.JamaniVDCMUN,
    loan.JamaniWardNo ? `वडा नं. ${loan.JamaniWardNo}` : '',
  ]
    .filter(Boolean)
    .join(', ');
  return [
    {
      JamaniName: loan.JamaniName || '',
      JamaniMemberNo: loan.JamaniMemberNo || '',
      JamaniAddress: addr,
      JamaniAmount: loan.JamaniTypeRs || loan.LoanAmount || '',
      Remarks: '',
    },
  ];
}

async function getLoanPersonalTamasukData(id) {
  const [rows] = await pool.query(
    `SELECT lpt.*, b.name AS branch_name, b.id AS branch_table_id
       FROM loanpersonaltamasuks lpt
       LEFT JOIN branches b ON b.code COLLATE utf8mb4_general_ci = lpt.BranchID COLLATE utf8mb4_general_ci
      WHERE lpt.id = ?`,
    [id]
  );
  if (!rows[0]) return null;
  const personalTamasuk = rows[0];

  if (personalTamasuk.JamaniItems && typeof personalTamasuk.JamaniItems === 'string') {
    try {
      personalTamasuk.JamaniItems = JSON.parse(personalTamasuk.JamaniItems);
    } catch {
      personalTamasuk.JamaniItems = [];
    }
  }

  const [memberRows] = await pool.query('SELECT * FROM memberdetail WHERE MemberNo = ?', [personalTamasuk.MemberNo]);
  const member = memberRows[0] || {};

  const [loanRows] = await pool.query('SELECT * FROM loandetail WHERE LoanNo = ?', [personalTamasuk.LoanNo]);
  const loan = loanRows[0] || {};

  const [sakshiRows] = await pool.query('SELECT * FROM sakshidetail WHERE LoanNo = ?', [personalTamasuk.LoanNo]);

  const [orgRows] = await pool.query('SELECT * FROM organization_details ORDER BY id ASC LIMIT 1');
  const enterprise = orgRows[0] || {};

  const [branchRows] = await pool.query('SELECT * FROM branches WHERE code = ?', [personalTamasuk.BranchID || member.BranchID || '']);
  const branch = branchRows[0] || {};

  let staffs = [];
  if (branch.id) {
    const [sRows] = await pool.query('SELECT staffno, name, name_eng, post FROM staffs WHERE branch_id = ?', [branch.id]);
    staffs = sRows;
  } else {
    const [sRows] = await pool.query('SELECT staffno, name, name_eng, post FROM staffs');
    staffs = sRows;
  }
  const posts = [...new Set(staffs.map((s) => s.post).filter(Boolean))];

  return {
    personalTamasuk,
    member,
    loan,
    depositJamanis: buildDepositJamaniList(loan),
    sakshis: sakshiRows,
    enterprise,
    branch,
    staffs,
    posts,
  };
}

// ── GET /  –  List personal tamasuk records ─────────────────────────────────
router.get('/', requirePermission('loanpersonaltamasuk.view'), wrap(async (req, res) => {
  const { q, branch, status, page = 1, limit = 25 } = req.query;
  const where = [];
  const params = [];

  if (!canAccessAllBranches(req.user)) {
    where.push('lpt.BranchID = ?');
    params.push(req.user.branch.code);
  } else if (branch) {
    where.push('lpt.BranchID = ?');
    params.push(branch);
  }

  if (q) {
    where.push(
      '(lpt.MemberNo LIKE ? OR lpt.LoanNo LIKE ? OR lpt.BorrowerName LIKE ? OR lpt.JamaniName LIKE ? OR lpt.JamaniMemberNo LIKE ? OR m.FullName LIKE ?)'
    );
    const like = `%${q}%`;
    params.push(like, like, like, like, like, like);
  }

  if (status === 'APPROVED') {
    where.push('lpt.ApprovedStatus = 1');
  } else if (status === 'PENDING') {
    where.push('(lpt.ApprovedStatus = 0 OR lpt.ApprovedStatus IS NULL)');
  }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const countSql = `
    SELECT COUNT(*) AS total
      FROM loanpersonaltamasuks lpt
      LEFT JOIN memberdetail m ON m.MemberNo COLLATE utf8mb4_general_ci = lpt.MemberNo COLLATE utf8mb4_general_ci
    ${whereClause}`;
  const [cnt] = await pool.query(countSql, params);
  const total = cnt[0]?.total || 0;

  const offset = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
  const listSql = `
    ${LIST_SELECT}
    ${whereClause}
    ORDER BY lpt.ApprovedStatus ASC, lpt.id DESC
    LIMIT ? OFFSET ?`;
  const [rows] = await pool.query(listSql, [...params, parseInt(limit, 10), offset]);

  const items = rows.map((r) => withFlags(req.user, r));

  res.json({
    loanPersonalTamasuks: items,
    data: items,
    pagination: {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      total,
      totalPages: Math.ceil(total / parseInt(limit, 10)),
    },
  });
}));

// ── GET /stats  –  Pending and total stats ──────────────────────────────────
router.get('/stats', requirePermission('loanpersonaltamasuk.view'), wrap(async (req, res) => {
  const where = [];
  const params = [];

  if (!canAccessAllBranches(req.user)) {
    where.push('BranchID = ?');
    params.push(req.user.branch.code);
  }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(COALESCE(ApprovedStatus, 0) = 0), 0) AS pending
       FROM loanpersonaltamasuks
      ${whereClause}`,
    params
  );

  res.json({
    total: Number(rows[0]?.total || 0),
    pending: Number(rows[0]?.pending || 0),
  });
}));

// ── GET /options/members  –  Members with loans ─────────────────────────────
router.get('/options/members', requirePermission('loanpersonaltamasuk.create'), wrap(async (req, res) => {
  const where = [];
  const params = [];

  if (!canAccessAllBranches(req.user)) {
    where.push('m.BranchID = ?');
    params.push(req.user.branch.code);
  }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await pool.query(
    `SELECT DISTINCT m.MemberNo, m.FullName, m.BranchID
       FROM memberdetail m
       INNER JOIN loandetail l ON l.MemberNo COLLATE utf8mb4_general_ci = m.MemberNo COLLATE utf8mb4_general_ci
      ${whereClause}
      ORDER BY m.FullName ASC`,
    params
  );

  res.json(rows);
}));

// ── GET /options/loans/:memberNo  –  Loans for a member ────────────────────
router.get('/options/loans/:memberNo', requirePermission('loanpersonaltamasuk.create'), wrap(async (req, res) => {
  const { memberNo } = req.params;
  const [rows] = await pool.query(
    `SELECT l.LoanNo, l.LoanType, l.LoanPurpose, l.LoanAmount, l.RateOfInterest, l.LoanPeriodYear, l.LoanPeriodMonth, l.LoanKista, l.EntryDate
       FROM loandetail l
      WHERE l.MemberNo = ?
      ORDER BY l.id DESC`,
    [memberNo]
  );
  res.json(rows);
}));

// ── GET /context/:memberNo/:loanNo  –  Pre-fill context for form ────────────
router.get('/context/:memberNo/:loanNo', requirePermission('loanpersonaltamasuk.create'), wrap(async (req, res) => {
  const { memberNo, loanNo } = req.params;

  const [memberRows] = await pool.query('SELECT * FROM memberdetail WHERE MemberNo = ?', [memberNo]);
  const member = memberRows[0] || null;

  const [loanRows] = await pool.query('SELECT * FROM loandetail WHERE LoanNo = ?', [loanNo]);
  const loan = loanRows[0] || null;

  const [sakshiRows] = await pool.query('SELECT * FROM sakshidetail WHERE LoanNo = ?', [loanNo]);

  const [orgRows] = await pool.query('SELECT * FROM organization_details ORDER BY id ASC LIMIT 1');
  const enterprise = orgRows[0] || {};

  const branchCode = member?.BranchID || req.user.branch?.code || '';
  const [branchRows] = await pool.query('SELECT * FROM branches WHERE code = ?', [branchCode]);
  const branch = branchRows[0] || {};

  let staffs = [];
  if (branch.id) {
    const [sRows] = await pool.query('SELECT staffno, name, name_eng, post FROM staffs WHERE branch_id = ?', [branch.id]);
    staffs = sRows;
  } else {
    const [sRows] = await pool.query('SELECT staffno, name, name_eng, post FROM staffs');
    staffs = sRows;
  }

  const posts = [...new Set(staffs.map((s) => s.post).filter(Boolean))];
  const loanHead = staffs.find((s) => s.post?.includes('ऋण विभाग प्रमुख') || s.post?.includes('ऋण बिभाग प्रमुख')) || null;
  const manager = staffs.find((s) => s.post?.includes('ब्यबस्थापक') || s.post?.includes('व्यवस्थापक')) || null;

  res.json({
    member,
    loan,
    depositJamanis: buildDepositJamaniList(loan),
    sakshis: sakshiRows,
    enterprise,
    branch,
    staffs,
    posts,
    loanHead,
    manager,
  });
}));

// ── GET /:id  –  Fetch single record ─────────────────────────────────────────
router.get('/:id', requirePermission('loanpersonaltamasuk.view'), wrap(async (req, res) => {
  const data = await getLoanPersonalTamasukData(req.params.id);
  if (!data) return res.status(404).json({ message: 'व्यक्तिगत तमसुक फेला परेन।' });

  if (!inScope(req.user, data.personalTamasuk)) {
    return res.status(403).json({ message: 'तपाईंलाई यो शाखाको विवरण हेर्ने अधिकार छैन।' });
  }

  res.json({
    ...data,
    can_edit: !data.personalTamasuk.ApprovedStatus || req.user.permissions.includes('loanpersonaltamasuk.approve'),
    can_delete: req.user.permissions.includes('loanpersonaltamasuk.delete'),
    can_approve: req.user.permissions.includes('loanpersonaltamasuk.approve') && !data.personalTamasuk.ApprovedStatus,
  });
}));

// ── POST /  –  Create record ─────────────────────────────────────────────────
router.post('/', requirePermission('loanpersonaltamasuk.create'), wrap(async (req, res) => {
  const {
    MemberNo,
    LoanNo,
    EntryDate,
    SahakariAin,
    JillaSahakariAddress,
    BorrowerName,
    BorrowerGrandfatherName,
    BorrowerFatherName,
    BorrowerProvince,
    BorrowerDistrict,
    BorrowerPalika,
    BorrowerWard,
    BorrowerTmpProvince,
    BorrowerTmpDistrict,
    BorrowerTmpPalika,
    BorrowerTmpWard,
    BorrowerCitizenshipNo,
    BorrowerCitizenshipDate,
    BorrowerCitizenshipDistrict,
    BorrowerAge,
    LoanPurpose,
    LoanApplicationDate,
    LoanAmount,
    LoanAmountWords,
    RateOfInterest,
    LoanPeriodYear,
    LoanPeriodMonth,
    LoanKista,
    JamaniName,
    JamaniMemberNo,
    JamaniAddress,
    JamaniAmount,
    JamaniRemarks,
    JamaniItems,
    SakshiName1,
    SakshiDistrict1,
    SakshiPalika1,
    SakshiWardNo1,
    SakshiMemberNo1,
    SakshiName2,
    SakshiDistrict2,
    SakshiPalika2,
    SakshiWardNo2,
    SakshiMemberNo2,
    LegalYear,
    LegalMonth,
    LegalDay,
    LegalDayOfWeek,
    LoanBhibhagPramukh,
    Byabasthapak,
    StaffID,
    StaffName,
    StaffPost,
    Remarks,
  } = req.body;

  if (!MemberNo) return res.status(400).json({ message: 'सदस्यता नं. अनिवार्य छ।' });
  if (!LoanNo) return res.status(400).json({ message: 'ऋण नं. अनिवार्य छ।' });

  let branchId = req.user.branch?.code || null;
  const [mRows] = await pool.query('SELECT BranchID FROM memberdetail WHERE MemberNo = ?', [MemberNo]);
  if (mRows[0]?.BranchID) branchId = mRows[0].BranchID;

  const [result] = await pool.query(
    `INSERT INTO loanpersonaltamasuks (
       MemberNo, LoanNo, EntryDate,
       SahakariAin, JillaSahakariAddress,
       BorrowerName, BorrowerGrandfatherName, BorrowerFatherName,
       BorrowerProvince, BorrowerDistrict, BorrowerPalika, BorrowerWard,
       BorrowerTmpProvince, BorrowerTmpDistrict, BorrowerTmpPalika, BorrowerTmpWard,
       BorrowerCitizenshipNo, BorrowerCitizenshipDate, BorrowerCitizenshipDistrict, BorrowerAge,
       LoanPurpose, LoanApplicationDate, LoanAmount, LoanAmountWords, RateOfInterest, LoanPeriodYear, LoanPeriodMonth, LoanKista,
       JamaniName, JamaniMemberNo, JamaniAddress, JamaniAmount, JamaniRemarks, JamaniItems,
       SakshiName1, SakshiDistrict1, SakshiPalika1, SakshiWardNo1, SakshiMemberNo1,
       SakshiName2, SakshiDistrict2, SakshiPalika2, SakshiWardNo2, SakshiMemberNo2,
       LegalYear, LegalMonth, LegalDay, LegalDayOfWeek,
       LoanBhibhagPramukh, Byabasthapak, StaffID, StaffName, StaffPost, Remarks,
       BranchID, CreatedBy, CreatedByName
     ) VALUES (
       ?, ?, ?,
       ?, ?,
       ?, ?, ?,
       ?, ?, ?, ?,
       ?, ?, ?, ?,
       ?, ?, ?, ?,
       ?, ?, ?, ?, ?, ?, ?, ?,
       ?, ?, ?, ?, ?, ?,
       ?, ?, ?, ?, ?,
       ?, ?, ?, ?, ?,
       ?, ?, ?, ?,
       ?, ?, ?, ?, ?, ?,
       ?, ?, ?
     )`,
    [
      MemberNo, LoanNo, EntryDate || null,
      SahakariAin || '२०४८', JillaSahakariAddress || null,
      BorrowerName || null, BorrowerGrandfatherName || null, BorrowerFatherName || null,
      BorrowerProvince || null, BorrowerDistrict || null, BorrowerPalika || null, BorrowerWard || null,
      BorrowerTmpProvince || null, BorrowerTmpDistrict || null, BorrowerTmpPalika || null, BorrowerTmpWard || null,
      BorrowerCitizenshipNo || null, BorrowerCitizenshipDate || null, BorrowerCitizenshipDistrict || null, BorrowerAge || null,
      LoanPurpose || null, LoanApplicationDate || null, LoanAmount || null, LoanAmountWords || null, RateOfInterest || null, LoanPeriodYear || null, LoanPeriodMonth || null, LoanKista || null,
      JamaniName || null, JamaniMemberNo || null, JamaniAddress || null, JamaniAmount || null, JamaniRemarks || null,
      JamaniItems ? JSON.stringify(JamaniItems) : null,
      SakshiName1 || null, SakshiDistrict1 || null, SakshiPalika1 || null, SakshiWardNo1 || null, SakshiMemberNo1 || null,
      SakshiName2 || null, SakshiDistrict2 || null, SakshiPalika2 || null, SakshiWardNo2 || null, SakshiMemberNo2 || null,
      LegalYear || null, LegalMonth || null, LegalDay || null, LegalDayOfWeek || null,
      LoanBhibhagPramukh || null, Byabasthapak || null, StaffID || null, StaffName || null, StaffPost || null, Remarks || null,
      branchId, req.user.id || null, req.user.name || null,
    ]
  );

  const newId = result.insertId;

  try {
    const approverIds = await usersWithPermission('loanpersonaltamasuk.approve', req.user.id, branchId);
    if (approverIds.length > 0) {
      await notify(approverIds, {
        type: 'loanpersonaltamasuk.submitted',
        title: 'नयाँ व्यक्तिगत तमसुक प्रमाणीकरणका लागि पेश भयो',
        body: `सदस्य नं. ${MemberNo} (ऋण नं. ${LoanNo}) को व्यक्तिगत तमसुक पेश गरिएको छ।`,
        link: `/loan/personal-tamasuk/${newId}`,
      });
    }
  } catch (err) {
    console.error('Failed to notify approvers:', err);
  }

  res.status(201).json({
    message: 'व्यक्तिगत तमसुक सफलतापूर्वक सुरक्षित गरियो।',
    id: newId,
  });
}));

// ── PUT /:id  –  Update record ───────────────────────────────────────────────
router.put('/:id', requirePermission('loanpersonaltamasuk.edit'), wrap(async (req, res) => {
  const [existing] = await pool.query('SELECT * FROM loanpersonaltamasuks WHERE id = ?', [req.params.id]);
  if (!existing[0]) return res.status(404).json({ message: 'व्यक्तिगत तमसुक फेला परेन।' });

  if (!inScope(req.user, existing[0])) {
    return res.status(403).json({ message: 'तपाईंलाई यो शाखाको विवरण सम्पादन गर्ने अधिकार छैन।' });
  }

  if (existing[0].ApprovedStatus && !req.user.permissions.includes('loanpersonaltamasuk.approve')) {
    return res.status(400).json({ message: 'प्रमाणित भइसकेको तमसुक सम्पादन गर्न सकिँदैन।' });
  }

  const {
    MemberNo,
    LoanNo,
    EntryDate,
    SahakariAin,
    JillaSahakariAddress,
    BorrowerName,
    BorrowerGrandfatherName,
    BorrowerFatherName,
    BorrowerProvince,
    BorrowerDistrict,
    BorrowerPalika,
    BorrowerWard,
    BorrowerTmpProvince,
    BorrowerTmpDistrict,
    BorrowerTmpPalika,
    BorrowerTmpWard,
    BorrowerCitizenshipNo,
    BorrowerCitizenshipDate,
    BorrowerCitizenshipDistrict,
    BorrowerAge,
    LoanPurpose,
    LoanApplicationDate,
    LoanAmount,
    LoanAmountWords,
    RateOfInterest,
    LoanPeriodYear,
    LoanPeriodMonth,
    LoanKista,
    JamaniName,
    JamaniMemberNo,
    JamaniAddress,
    JamaniAmount,
    JamaniRemarks,
    JamaniItems,
    SakshiName1,
    SakshiDistrict1,
    SakshiPalika1,
    SakshiWardNo1,
    SakshiMemberNo1,
    SakshiName2,
    SakshiDistrict2,
    SakshiPalika2,
    SakshiWardNo2,
    SakshiMemberNo2,
    LegalYear,
    LegalMonth,
    LegalDay,
    LegalDayOfWeek,
    LoanBhibhagPramukh,
    Byabasthapak,
    StaffID,
    StaffName,
    StaffPost,
    Remarks,
  } = req.body;

  await pool.query(
    `UPDATE loanpersonaltamasuks
        SET MemberNo = ?, LoanNo = ?, EntryDate = ?,
            SahakariAin = ?, JillaSahakariAddress = ?,
            BorrowerName = ?, BorrowerGrandfatherName = ?, BorrowerFatherName = ?,
            BorrowerProvince = ?, BorrowerDistrict = ?, BorrowerPalika = ?, BorrowerWard = ?,
            BorrowerTmpProvince = ?, BorrowerTmpDistrict = ?, BorrowerTmpPalika = ?, BorrowerTmpWard = ?,
            BorrowerCitizenshipNo = ?, BorrowerCitizenshipDate = ?, BorrowerCitizenshipDistrict = ?, BorrowerAge = ?,
            LoanPurpose = ?, LoanApplicationDate = ?, LoanAmount = ?, LoanAmountWords = ?, RateOfInterest = ?, LoanPeriodYear = ?, LoanPeriodMonth = ?, LoanKista = ?,
            JamaniName = ?, JamaniMemberNo = ?, JamaniAddress = ?, JamaniAmount = ?, JamaniRemarks = ?, JamaniItems = ?,
            SakshiName1 = ?, SakshiDistrict1 = ?, SakshiPalika1 = ?, SakshiWardNo1 = ?, SakshiMemberNo1 = ?,
            SakshiName2 = ?, SakshiDistrict2 = ?, SakshiPalika2 = ?, SakshiWardNo2 = ?, SakshiMemberNo2 = ?,
            LegalYear = ?, LegalMonth = ?, LegalDay = ?, LegalDayOfWeek = ?,
            LoanBhibhagPramukh = ?, Byabasthapak = ?, StaffID = ?, StaffName = ?, StaffPost = ?, Remarks = ?
      WHERE id = ?`,
    [
      MemberNo || existing[0].MemberNo,
      LoanNo || existing[0].LoanNo,
      EntryDate || null,
      SahakariAin || '२०४८',
      JillaSahakariAddress || null,
      BorrowerName || null,
      BorrowerGrandfatherName || null,
      BorrowerFatherName || null,
      BorrowerProvince || null,
      BorrowerDistrict || null,
      BorrowerPalika || null,
      BorrowerWard || null,
      BorrowerTmpProvince || null,
      BorrowerTmpDistrict || null,
      BorrowerTmpPalika || null,
      BorrowerTmpWard || null,
      BorrowerCitizenshipNo || null,
      BorrowerCitizenshipDate || null,
      BorrowerCitizenshipDistrict || null,
      BorrowerAge || null,
      LoanPurpose || null,
      LoanApplicationDate || null,
      LoanAmount || null,
      LoanAmountWords || null,
      RateOfInterest || null,
      LoanPeriodYear || null,
      LoanPeriodMonth || null,
      LoanKista || null,
      JamaniName || null,
      JamaniMemberNo || null,
      JamaniAddress || null,
      JamaniAmount || null,
      JamaniRemarks || null,
      JamaniItems ? JSON.stringify(JamaniItems) : null,
      SakshiName1 || null,
      SakshiDistrict1 || null,
      SakshiPalika1 || null,
      SakshiWardNo1 || null,
      SakshiMemberNo1 || null,
      SakshiName2 || null,
      SakshiDistrict2 || null,
      SakshiPalika2 || null,
      SakshiWardNo2 || null,
      SakshiMemberNo2 || null,
      LegalYear || null,
      LegalMonth || null,
      LegalDay || null,
      LegalDayOfWeek || null,
      LoanBhibhagPramukh || null,
      Byabasthapak || null,
      StaffID || null,
      StaffName || null,
      StaffPost || null,
      Remarks || null,
      req.params.id,
    ]
  );

  res.json({ message: 'व्यक्तिगत तमसुक सफलतापूर्वक अद्यावधिक गरियो।' });
}));

// ── POST /:id/approve  –  Approve record ─────────────────────────────────────
router.post('/:id/approve', requirePermission('loanpersonaltamasuk.approve'), wrap(async (req, res) => {
  const [existing] = await pool.query('SELECT * FROM loanpersonaltamasuks WHERE id = ?', [req.params.id]);
  if (!existing[0]) return res.status(404).json({ message: 'व्यक्तिगत तमसुक फेला परेन।' });

  if (!inScope(req.user, existing[0])) {
    return res.status(403).json({ message: 'तपाईंलाई यो शाखाको विवरण प्रमाणीकरण गर्ने अधिकार छैन।' });
  }

  const approverName = req.user.nepaliName || req.user.name || req.user.email;

  await pool.query(
    `UPDATE loanpersonaltamasuks
        SET ApprovedStatus = 1,
            ApprovedBy = ?,
            ApprovedAt = NOW()
      WHERE id = ?`,
    [approverName, req.params.id]
  );

  if (existing[0].CreatedBy) {
    try {
      await notify([existing[0].CreatedBy], {
        type: 'loanpersonaltamasuk.approved',
        title: 'व्यक्तिगत तमसुक प्रमाणित भयो',
        body: `सदस्य नं. ${existing[0].MemberNo} (ऋण नं. ${existing[0].LoanNo}) को व्यक्तिगत तमसुक ${approverName} द्वारा प्रमाणित गरिएको छ।`,
        link: `/loan/personal-tamasuk/${req.params.id}`,
      });
    } catch (e) {
      console.error('Error sending approval notification:', e);
    }
  }

  res.json({
    message: 'व्यक्तिगत तमसुक सफलतापूर्वक प्रमाणित गरियो।',
    ApprovedStatus: 1,
    ApprovedBy: approverName,
    ApprovedAt: new Date().toISOString(),
  });
}));

// ── DELETE /:id  –  Delete record ───────────────────────────────────────────
router.delete('/:id', requirePermission('loanpersonaltamasuk.delete'), wrap(async (req, res) => {
  const [existing] = await pool.query('SELECT * FROM loanpersonaltamasuks WHERE id = ?', [req.params.id]);
  if (!existing[0]) return res.status(404).json({ message: 'व्यक्तिगत तमसुक फेला परेन।' });

  if (!inScope(req.user, existing[0])) {
    return res.status(403).json({ message: 'तपाईंलाई यो शाखाको विवरण मेटाउने अधिकार छैन।' });
  }

  await pool.query('DELETE FROM loanpersonaltamasuks WHERE id = ?', [req.params.id]);
  res.json({ message: 'व्यक्तिगत तमसुक सफलतापूर्वक मेटाइयो।' });
}));

export default router;
