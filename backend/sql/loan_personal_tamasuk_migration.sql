-- ============================================================
-- Loan Personal Tamasuk (व्यक्तिगत तमसुक) Migration
-- ============================================================

CREATE TABLE IF NOT EXISTS loanpersonaltamasuks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  MemberNo VARCHAR(255) NOT NULL,
  LoanNo VARCHAR(255) NOT NULL,
  EntryDate VARCHAR(100) NULL,

  -- सहकारी ऐन तथा ठेगाना
  SahakariAin VARCHAR(100) DEFAULT '२०४८',
  JillaSahakariAddress VARCHAR(150) NULL,

  -- ऋणीको विवरण (Borrower)
  BorrowerName VARCHAR(255) NULL,
  BorrowerGrandfatherName VARCHAR(255) NULL,
  BorrowerFatherName VARCHAR(255) NULL,
  BorrowerProvince VARCHAR(100) NULL,
  BorrowerDistrict VARCHAR(100) NULL,
  BorrowerPalika VARCHAR(150) NULL,
  BorrowerWard VARCHAR(50) NULL,
  BorrowerTmpProvince VARCHAR(100) NULL,
  BorrowerTmpDistrict VARCHAR(100) NULL,
  BorrowerTmpPalika VARCHAR(150) NULL,
  BorrowerTmpWard VARCHAR(50) NULL,
  BorrowerCitizenshipNo VARCHAR(100) NULL,
  BorrowerCitizenshipDate VARCHAR(100) NULL,
  BorrowerCitizenshipDistrict VARCHAR(100) NULL,
  BorrowerAge VARCHAR(50) NULL,

  -- ऋण विवरण (Loan)
  LoanPurpose VARCHAR(255) NULL,
  LoanApplicationDate VARCHAR(100) NULL,
  LoanAmount VARCHAR(100) NULL,
  LoanAmountWords VARCHAR(255) NULL,
  RateOfInterest VARCHAR(50) NULL,
  LoanPeriodYear VARCHAR(50) NULL,
  LoanPeriodMonth VARCHAR(50) NULL,
  LoanKista VARCHAR(50) NULL,

  -- तपसिल: व्यक्तिगत धन जमानी विवरण (Personal Guarantee / निक्षेप जमानी विवरण)
  JamaniName VARCHAR(255) NULL,
  JamaniMemberNo VARCHAR(100) NULL,
  JamaniAddress VARCHAR(255) NULL,
  JamaniAmount VARCHAR(100) NULL,
  JamaniRemarks TEXT NULL,
  JamaniItems JSON NULL,

  -- साक्षी विवरण (Witnesses)
  SakshiName1 VARCHAR(255) NULL,
  SakshiDistrict1 VARCHAR(100) NULL,
  SakshiPalika1 VARCHAR(150) NULL,
  SakshiWardNo1 VARCHAR(50) NULL,
  SakshiMemberNo1 VARCHAR(100) NULL,

  SakshiName2 VARCHAR(255) NULL,
  SakshiDistrict2 VARCHAR(100) NULL,
  SakshiPalika2 VARCHAR(150) NULL,
  SakshiWardNo2 VARCHAR(50) NULL,
  SakshiMemberNo2 VARCHAR(100) NULL,

  -- कानूनी मिति (ईति सम्वत्)
  LegalYear VARCHAR(50) NULL,
  LegalMonth VARCHAR(50) NULL,
  LegalDay VARCHAR(50) NULL,
  LegalDayOfWeek VARCHAR(50) NULL,

  -- कर्मचारी विवरण
  LoanBhibhagPramukh VARCHAR(255) NULL,
  Byabasthapak VARCHAR(255) NULL,
  StaffID VARCHAR(100) NULL,
  StaffName VARCHAR(255) NULL,
  StaffPost VARCHAR(255) NULL,
  Remarks TEXT NULL,

  -- Approval & Branch Audit
  ApprovedStatus TINYINT(1) DEFAULT 0,
  ApprovedBy VARCHAR(255) NULL,
  ApprovedAt DATETIME NULL,
  BranchID VARCHAR(20) NULL,
  CreatedBy INT NULL,
  CreatedByName VARCHAR(255) NULL,
  Created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_member (MemberNo),
  INDEX idx_loan (LoanNo),
  INDEX idx_branch (BranchID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Permissions
INSERT IGNORE INTO permissions (code, description) VALUES
  ('loanpersonaltamasuk.view',    'View loan personal tamasuk'),
  ('loanpersonaltamasuk.create',  'Create loan personal tamasuk'),
  ('loanpersonaltamasuk.edit',    'Edit loan personal tamasuk'),
  ('loanpersonaltamasuk.approve', 'Verify/approve loan personal tamasuk'),
  ('loanpersonaltamasuk.delete',  'Delete loan personal tamasuk');

-- Assign permissions to roles
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON 1=1
 WHERE r.name = 'Operator'
   AND p.code IN ('loanpersonaltamasuk.view', 'loanpersonaltamasuk.create', 'loanpersonaltamasuk.edit');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON 1=1
 WHERE r.name = 'Admin'
   AND p.code IN ('loanpersonaltamasuk.view', 'loanpersonaltamasuk.create', 'loanpersonaltamasuk.edit', 'loanpersonaltamasuk.approve');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON 1=1
 WHERE r.name = 'Administrator'
   AND p.code IN ('loanpersonaltamasuk.view', 'loanpersonaltamasuk.create', 'loanpersonaltamasuk.edit', 'loanpersonaltamasuk.approve', 'loanpersonaltamasuk.delete');
