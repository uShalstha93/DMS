-- ============================================================
-- 5Cs Analysis (५ 'सि' विश्लेषण / ऋण मापन प्रतिवेदन) Migration
-- ============================================================

CREATE TABLE IF NOT EXISTS loananalysis5c (
  id INT AUTO_INCREMENT PRIMARY KEY,
  MemberNo VARCHAR(255) NOT NULL,
  LoanNo VARCHAR(255) NOT NULL,
  EntryDate VARCHAR(100) NULL,

  -- ऋणी तथा ऋण विवरण
  BorrowerName VARCHAR(255) NULL,
  LoanPurpose VARCHAR(255) NULL,
  LoanAmount VARCHAR(100) NULL,
  CollateralOwnerRelation VARCHAR(100) NULL,
  CollateralOwnerName VARCHAR(255) NULL,

  -- ३५ सूचकहरूको अंक (JSON)
  ScoresJson JSON NULL,

  -- ५ 'सि' प्राप्ताङ्क सारांश
  CapacityScore DECIMAL(6,2) DEFAULT 0,
  CharacterScore DECIMAL(6,2) DEFAULT 0,
  CollateralScore DECIMAL(6,2) DEFAULT 0,
  CapitalScore DECIMAL(6,2) DEFAULT 0,
  ConditionScore DECIMAL(6,2) DEFAULT 0,
  FullMarks DECIMAL(6,2) DEFAULT 100,
  TotalScore DECIMAL(6,2) DEFAULT 0,
  Percentage DECIMAL(6,2) DEFAULT 0,
  DecisionTier VARCHAR(100) NULL,
  DecisionText TEXT NULL,

  -- मूल्याङ्कनकर्ताको राय, टिप्पणी तथा सिफारिश
  Remarks TEXT NULL,

  -- परामर्शकर्ता र प्रमाणित गर्ने
  RecommenderName VARCHAR(255) NULL,
  RecommenderPost VARCHAR(255) NULL,
  RecommenderDate VARCHAR(100) NULL,
  ApproverName VARCHAR(255) NULL,
  ApproverPost VARCHAR(255) NULL,
  ApproverDate VARCHAR(100) NULL,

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
  INDEX idx_branch (BranchID),
  INDEX idx_approved (ApprovedStatus)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Permissions
INSERT IGNORE INTO permissions (code, description) VALUES
  ('loananalysis5c.view',    'View 5C analysis'),
  ('loananalysis5c.create',  'Create 5C analysis'),
  ('loananalysis5c.edit',    'Edit 5C analysis'),
  ('loananalysis5c.approve', 'Verify/approve 5C analysis'),
  ('loananalysis5c.delete',  'Delete 5C analysis');

-- Assign permissions to roles
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON 1=1
 WHERE r.name = 'Operator'
   AND p.code IN ('loananalysis5c.view', 'loananalysis5c.create', 'loananalysis5c.edit');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON 1=1
 WHERE r.name = 'Admin'
   AND p.code IN ('loananalysis5c.view', 'loananalysis5c.create', 'loananalysis5c.edit', 'loananalysis5c.approve');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON 1=1
 WHERE r.name = 'Administrator'
   AND p.code IN ('loananalysis5c.view', 'loananalysis5c.create', 'loananalysis5c.edit', 'loananalysis5c.approve', 'loananalysis5c.delete');
