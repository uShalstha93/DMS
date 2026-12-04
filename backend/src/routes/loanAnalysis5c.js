import { Router } from 'express';
import { pool } from '../db.js';
import { authenticate, canAccessAllBranches, requirePermission } from '../middleware/auth.js';
import { wrap } from '../utils/asyncHandler.js';
import { notify, usersWithPermission } from '../utils/notify.js';

const router = Router();
router.use(authenticate);

const LIST_SELECT = `
  SELECT la.id, la.MemberNo, la.LoanNo, la.EntryDate,
         la.BorrowerName, la.LoanPurpose, la.LoanAmount,
         la.CapacityScore, la.CharacterScore, la.CollateralScore,
         la.CapitalScore, la.ConditionScore, la.FullMarks,
         la.TotalScore, la.Percentage, la.DecisionTier,
         la.ApprovedStatus, la.ApprovedBy, la.ApprovedAt, la.BranchID,
         m.FullName AS MemberName, l.LoanType,
         b.name AS branch_name
    FROM loananalysis5c la
    LEFT JOIN memberdetail m ON m.MemberNo COLLATE utf8mb4_general_ci = la.MemberNo COLLATE utf8mb4_general_ci
    LEFT JOIN loandetail l ON l.LoanNo COLLATE utf8mb4_general_ci = la.LoanNo COLLATE utf8mb4_general_ci
    LEFT JOIN branches b ON b.code COLLATE utf8mb4_general_ci = la.BranchID COLLATE utf8mb4_general_ci`;

const inScope = (user, item) =>
  canAccessAllBranches(user) || item.BranchID === user.branch?.code;

const withFlags = (user, item) => ({
  ...item,
  can_edit: !item.ApprovedStatus || user.permissions.includes('loananalysis5c.approve'),
  can_delete: user.permissions.includes('loananalysis5c.delete'),
});

function formatEnterprise(row) {
  if (!row) return {};
  const cName = row.companyname || row.CompanyName || '';
  const ward = row.wardno || row.WardNo || '';
  const mun = row.munvdc || row.mun_vdc || row.VDCMUN || row.MunVDC || '';
  const dist = row.district || row.District || '';
  const addr = [mun, dist].filter(Boolean).join(', ') || row.Address || row.address || '';
  const regNo = row.registerno || row.RegisterNo || row.registrationno || row.RegistrationNo || '';
  return {
    ...row,
    CompanyName: cName,
    companyname: cName,
    Address: addr,
    address: addr,
    WardNo: ward,
    wardno: ward,
    District: dist,
    district: dist,
    MunVDC: mun,
    munvdc: mun,
    Province: row.province || row.Province || '',
    PanNo: row.panno || row.PanNo || '',
    RegisterNo: regNo,
    registerno: regNo,
    Phone: row.contactno || row.phone || '',
  };
}

function parseScores(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function getLoanAnalysis5cData(id) {
  const [rows] = await pool.query(
    `SELECT la.*, b.name AS branch_name, b.id AS branch_table_id
       FROM loananalysis5c la
       LEFT JOIN branches b ON b.code COLLATE utf8mb4_general_ci = la.BranchID COLLATE utf8mb4_general_ci
      WHERE la.id = ?`,
    [id]
  );
  if (!rows[0]) return null;
  const analysis5c = {
    ...rows[0],
    ScoresJson: parseScores(rows[0].ScoresJson),
  };

  const [memberRows] = await pool.query('SELECT * FROM memberdetail WHERE MemberNo = ?', [analysis5c.MemberNo]);
  const member = memberRows[0] || {};

  const [loanRows] = await pool.query('SELECT * FROM loandetail WHERE LoanNo = ?', [analysis5c.LoanNo]);
  const loan = loanRows[0] || {};

  const [dhitoRows] = await pool.query('SELECT * FROM dhitojamanidetail WHERE LoanNo = ?', [analysis5c.LoanNo]);

  const [orgRows] = await pool.query('SELECT * FROM organization_details ORDER BY id ASC LIMIT 1');
  const enterprise = formatEnterprise(orgRows[0]);

  const [branchRows] = await pool.query('SELECT * FROM branches WHERE code = ?', [analysis5c.BranchID || member.BranchID || '']);
  const branch = branchRows[0] || {};

  let staffs = [];
  if (branch.id) {
    const [sRows] = await pool.query('SELECT * FROM staffs WHERE branch_id = ?', [branch.id]);
    staffs = sRows;
  }

  return {
    analysis5c,
    member,
    loan,
    dhitos: dhitoRows,
    enterprise,
    branch,
    staffs,
  };
}

// ── GET /  –  List records ──────────────────────────────────────────────────
router.get('/', requirePermission('loananalysis5c.view'), wrap(async (req, res) => {
  const { q, branch, status, page = 1, limit = 25 } = req.query;
  const where = [];
  const params = [];

  if (!canAccessAllBranches(req.user)) {
    where.push('la.BranchID = ?');
    params.push(req.user.branch.code);
  } else if (branch) {
    where.push('la.BranchID = ?');
    params.push(branch);
  }

  if (q) {
    where.push(
      '(la.MemberNo LIKE ? OR la.LoanNo LIKE ? OR la.BorrowerName LIKE ? OR la.LoanPurpose LIKE ? OR m.FullName LIKE ?)'
    );
    const like = `%${q}%`;
    params.push(like, like, like, like, like);
  }

  if (status === 'APPROVED') {
    where.push('la.ApprovedStatus = 1');
  } else if (status === 'PENDING') {
    where.push('(la.ApprovedStatus = 0 OR la.ApprovedStatus IS NULL)');
  }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const countSql = `
    SELECT COUNT(*) AS total
      FROM loananalysis5c la
      LEFT JOIN memberdetail m ON m.MemberNo COLLATE utf8mb4_general_ci = la.MemberNo COLLATE utf8mb4_general_ci
    ${whereClause}`;
  const [cnt] = await pool.query(countSql, params);
  const total = cnt[0]?.total || 0;

  const offset = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
  const listSql = `
    ${LIST_SELECT}
    ${whereClause}
    ORDER BY la.ApprovedStatus ASC, la.id DESC
    LIMIT ? OFFSET ?`;
  const [rows] = await pool.query(listSql, [...params, parseInt(limit, 10), offset]);

  const items = rows.map((r) => withFlags(req.user, r));

  res.json({
    analyses: items,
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
router.get('/stats', requirePermission('loananalysis5c.view'), wrap(async (req, res) => {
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
       FROM loananalysis5c
      ${whereClause}`,
    params
  );

  res.json({
    total: Number(rows[0]?.total || 0),
    pending: Number(rows[0]?.pending || 0),
  });
}));

// ── GET /options/members  –  Members with loans ─────────────────────────────
router.get('/options/members', requirePermission('loananalysis5c.create'), wrap(async (req, res) => {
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

  const [orgRows] = await pool.query('SELECT * FROM organization_details ORDER BY id ASC LIMIT 1');

  res.json({ members: rows, enterprise: formatEnterprise(orgRows[0]) });
}));

// ── GET /options/loans/:memberNo  –  Loans for a member ────────────────────
router.get('/options/loans/:memberNo', requirePermission('loananalysis5c.create'), wrap(async (req, res) => {
  const { memberNo } = req.params;
  const [memberRows] = await pool.query('SELECT * FROM memberdetail WHERE MemberNo = ?', [memberNo]);
  const member = memberRows[0] || null;

  const [rows] = await pool.query(
    `SELECT l.*
       FROM loandetail l
      WHERE l.MemberNo = ?
      ORDER BY l.id DESC`,
    [memberNo]
  );
  res.json({ loans: rows, member });
}));

// ── GET /context/:memberNo/:loanNo  –  Pre-fill context for form ────────────
router.get('/context/:memberNo/:loanNo', requirePermission('loananalysis5c.create'), wrap(async (req, res) => {
  const { memberNo, loanNo } = req.params;

  const [memberRows] = await pool.query('SELECT * FROM memberdetail WHERE MemberNo = ?', [memberNo]);
  const member = memberRows[0] || null;

  const [loanRows] = await pool.query('SELECT * FROM loandetail WHERE LoanNo = ?', [loanNo]);
  const loan = loanRows[0] || null;

  const [dhitoRows] = await pool.query('SELECT * FROM dhitojamanidetail WHERE LoanNo = ?', [loanNo]);

  const [orgRows] = await pool.query('SELECT * FROM organization_details ORDER BY id ASC LIMIT 1');
  const enterprise = formatEnterprise(orgRows[0]);

  const branchCode = member?.BranchID || req.user.branch?.code || '';
  const [branchRows] = await pool.query('SELECT * FROM branches WHERE code = ?', [branchCode]);
  const branch = branchRows[0] || {};

  let staffs = [];
  if (branch.id) {
    const [sRows] = await pool.query('SELECT * FROM staffs WHERE branch_id = ?', [branch.id]);
    staffs = sRows;
  }

  res.json({
    member,
    loan,
    dhitos: dhitoRows,
    enterprise,
    branch,
    staffs,
  });
}));

// ── GET /:id  –  Fetch single record ─────────────────────────────────────────
router.get('/:id', requirePermission('loananalysis5c.view'), wrap(async (req, res) => {
  const data = await getLoanAnalysis5cData(req.params.id);
  if (!data) return res.status(404).json({ message: '५ सि विश्लेषण विवरण फेला परेन।' });

  if (!inScope(req.user, data.analysis5c)) {
    return res.status(403).json({ message: 'तपाईंलाई यो शाखाको विवरण हेर्ने अधिकार छैन।' });
  }

  res.json({
    ...data,
    can_edit: !data.analysis5c.ApprovedStatus || req.user.permissions.includes('loananalysis5c.approve'),
    can_delete: req.user.permissions.includes('loananalysis5c.delete'),
    can_approve: req.user.permissions.includes('loananalysis5c.approve') && !data.analysis5c.ApprovedStatus,
  });
}));

// ── POST /  –  Create record ─────────────────────────────────────────────────
router.post('/', requirePermission('loananalysis5c.create'), wrap(async (req, res) => {
  const {
    MemberNo,
    LoanNo,
    EntryDate,
    BorrowerName,
    LoanPurpose,
    LoanAmount,
    CollateralOwnerRelation,
    CollateralOwnerName,
    ScoresJson,
    CapacityScore,
    CharacterScore,
    CollateralScore,
    CapitalScore,
    ConditionScore,
    FullMarks,
    TotalScore,
    Percentage,
    DecisionTier,
    DecisionText,
    Remarks,
    RecommenderName,
    RecommenderPost,
    RecommenderDate,
    ApproverName,
    ApproverPost,
    ApproverDate,
  } = req.body;

  if (!MemberNo) return res.status(400).json({ message: 'सदस्यता नं. अनिवार्य छ।' });
  if (!LoanNo) return res.status(400).json({ message: 'ऋण नं. अनिवार्य छ।' });

  let branchId = req.user.branch?.code || null;
  const [mRows] = await pool.query('SELECT BranchID FROM memberdetail WHERE MemberNo = ?', [MemberNo]);
  if (mRows[0]?.BranchID) branchId = mRows[0].BranchID;

  const [result] = await pool.query(
    `INSERT INTO loananalysis5c (
       MemberNo, LoanNo, EntryDate,
       BorrowerName, LoanPurpose, LoanAmount,
       CollateralOwnerRelation, CollateralOwnerName,
       ScoresJson,
       CapacityScore, CharacterScore, CollateralScore, CapitalScore, ConditionScore,
       FullMarks, TotalScore, Percentage, DecisionTier, DecisionText,
       Remarks,
       RecommenderName, RecommenderPost, RecommenderDate,
       ApproverName, ApproverPost, ApproverDate,
       BranchID, CreatedBy, CreatedByName
     ) VALUES (
       ?, ?, ?,
       ?, ?, ?,
       ?, ?,
       ?,
       ?, ?, ?, ?, ?,
       ?, ?, ?, ?, ?,
       ?,
       ?, ?, ?,
       ?, ?, ?,
       ?, ?, ?
     )`,
    [
      MemberNo, LoanNo, EntryDate || null,
      BorrowerName || null, LoanPurpose || null, LoanAmount || null,
      CollateralOwnerRelation || null, CollateralOwnerName || null,
      JSON.stringify(ScoresJson || {}),
      Number(CapacityScore || 0), Number(CharacterScore || 0), Number(CollateralScore || 0),
      Number(CapitalScore || 0), Number(ConditionScore || 0),
      Number(FullMarks || 100), Number(TotalScore || 0), Number(Percentage || 0),
      DecisionTier || null, DecisionText || null,
      Remarks || null,
      RecommenderName || null, RecommenderPost || null, RecommenderDate || null,
      ApproverName || null, ApproverPost || null, ApproverDate || null,
      branchId, req.user.id || null, req.user.name || null,
    ]
  );

  const newId = result.insertId;

  // Notify Approvers
  try {
    const approverIds = await usersWithPermission('loananalysis5c.approve', req.user.id, branchId);
    if (approverIds.length > 0) {
      await notify(approverIds, {
        type: 'loananalysis5c.submitted',
        title: 'नयाँ ५ सि विश्लेषण (5Cs) प्रतिवेदन प्रमाणीकरणका लागि पेश भयो',
        body: `सदस्य नं. ${MemberNo} (ऋण नं. ${LoanNo}) को ५ सि विश्लेषण (${TotalScore}/${FullMarks} = ${Percentage}%) पेश गरिएको छ।`,
        link: `/loan/analysis5c/${newId}`,
      });
    }
  } catch (err) {
    console.error('Failed to notify approvers:', err);
  }

  res.status(201).json({
    message: '५ सि विश्लेषण प्रतिवेदन सफलतापूर्वक सुरक्षित गरियो।',
    id: newId,
  });
}));

// ── PUT /:id  –  Update record ───────────────────────────────────────────────
router.put('/:id', requirePermission('loananalysis5c.edit'), wrap(async (req, res) => {
  const [existing] = await pool.query('SELECT * FROM loananalysis5c WHERE id = ?', [req.params.id]);
  if (!existing[0]) return res.status(404).json({ message: 'विवरण फेला परेन।' });

  if (!inScope(req.user, existing[0])) {
    return res.status(403).json({ message: 'तपाईंलाई यो शाखाको विवरण सम्पादन गर्ने अधिकार छैन।' });
  }

  if (existing[0].ApprovedStatus && !req.user.permissions.includes('loananalysis5c.approve')) {
    return res.status(400).json({ message: 'प्रमाणित भइसकेको विवरण सम्पादन गर्न सकिँदैन।' });
  }

  const {
    MemberNo,
    LoanNo,
    EntryDate,
    BorrowerName,
    LoanPurpose,
    LoanAmount,
    CollateralOwnerRelation,
    CollateralOwnerName,
    ScoresJson,
    CapacityScore,
    CharacterScore,
    CollateralScore,
    CapitalScore,
    ConditionScore,
    FullMarks,
    TotalScore,
    Percentage,
    DecisionTier,
    DecisionText,
    Remarks,
    RecommenderName,
    RecommenderPost,
    RecommenderDate,
    ApproverName,
    ApproverPost,
    ApproverDate,
  } = req.body;

  await pool.query(
    `UPDATE loananalysis5c
        SET MemberNo = ?, LoanNo = ?, EntryDate = ?,
            BorrowerName = ?, LoanPurpose = ?, LoanAmount = ?,
            CollateralOwnerRelation = ?, CollateralOwnerName = ?,
            ScoresJson = ?,
            CapacityScore = ?, CharacterScore = ?, CollateralScore = ?,
            CapitalScore = ?, ConditionScore = ?,
            FullMarks = ?, TotalScore = ?, Percentage = ?,
            DecisionTier = ?, DecisionText = ?,
            Remarks = ?,
            RecommenderName = ?, RecommenderPost = ?, RecommenderDate = ?,
            ApproverName = ?, ApproverPost = ?, ApproverDate = ?
      WHERE id = ?`,
    [
      MemberNo || existing[0].MemberNo,
      LoanNo || existing[0].LoanNo,
      EntryDate || null,
      BorrowerName || null,
      LoanPurpose || null,
      LoanAmount || null,
      CollateralOwnerRelation || null,
      CollateralOwnerName || null,
      JSON.stringify(ScoresJson || {}),
      Number(CapacityScore || 0),
      Number(CharacterScore || 0),
      Number(CollateralScore || 0),
      Number(CapitalScore || 0),
      Number(ConditionScore || 0),
      Number(FullMarks || 100),
      Number(TotalScore || 0),
      Number(Percentage || 0),
      DecisionTier || null,
      DecisionText || null,
      Remarks || null,
      RecommenderName || null,
      RecommenderPost || null,
      RecommenderDate || null,
      ApproverName || null,
      ApproverPost || null,
      ApproverDate || null,
      req.params.id,
    ]
  );

  res.json({ message: '५ सि विश्लेषण प्रतिवेदन सफलतापूर्वक अद्यावधिक गरियो।' });
}));

// ── POST /:id/approve  –  Approve record ─────────────────────────────────────
router.post('/:id/approve', requirePermission('loananalysis5c.approve'), wrap(async (req, res) => {
  const [existing] = await pool.query('SELECT * FROM loananalysis5c WHERE id = ?', [req.params.id]);
  if (!existing[0]) return res.status(404).json({ message: 'विवरण फेला परेन।' });

  if (!inScope(req.user, existing[0])) {
    return res.status(403).json({ message: 'तपाईंलाई यो शाखाको विवरण प्रमाणीकरण गर्ने अधिकार छैन।' });
  }

  const approverName = req.user.nepaliName || req.user.name || req.user.email;

  await pool.query(
    `UPDATE loananalysis5c
        SET ApprovedStatus = 1,
            ApprovedBy = ?,
            ApprovedAt = NOW()
      WHERE id = ?`,
    [approverName, req.params.id]
  );

  if (existing[0].CreatedBy) {
    try {
      await notify([existing[0].CreatedBy], {
        type: 'loananalysis5c.approved',
        title: '५ सि विश्लेषण (5Cs) प्रतिवेदन प्रमाणित भयो',
        body: `सदस्य नं. ${existing[0].MemberNo} (ऋण नं. ${existing[0].LoanNo}) को ५ सि विश्लेषण ${approverName} द्वारा प्रमाणित गरिएको छ।`,
        link: `/loan/analysis5c/${req.params.id}`,
      });
    } catch (e) {
      console.error('Error sending approval notification:', e);
    }
  }

  res.json({
    message: '५ सि विश्लेषण प्रतिवेदन सफलतापूर्वक प्रमाणित गरियो।',
    ApprovedStatus: 1,
    ApprovedBy: approverName,
    ApprovedAt: new Date().toISOString(),
  });
}));

// ── DELETE /:id  –  Delete record ───────────────────────────────────────────
router.delete('/:id', requirePermission('loananalysis5c.delete'), wrap(async (req, res) => {
  const [existing] = await pool.query('SELECT * FROM loananalysis5c WHERE id = ?', [req.params.id]);
  if (!existing[0]) return res.status(404).json({ message: 'विवरण फेला परेन।' });

  if (!inScope(req.user, existing[0])) {
    return res.status(403).json({ message: 'तपाईंलाई यो शाखाको विवरण मेटाउने अधिकार छैन।' });
  }

  await pool.query('DELETE FROM loananalysis5c WHERE id = ?', [req.params.id]);
  res.json({ message: '५ सि विश्लेषण प्रतिवेदन सफलतापूर्वक मेटाइयो।' });
}));

export default router;
