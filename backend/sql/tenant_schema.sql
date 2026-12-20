-- ============================================================
-- DMS Tenant Database Schema
-- Exported from reference database (dmsdata)
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- Table: roles
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: permissions
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(80) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: role_permissions
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `role_permissions` (
  `role_id` int NOT NULL,
  `permission_id` int NOT NULL,
  PRIMARY KEY (`role_id`,`permission_id`),
  KEY `permission_id` (`permission_id`),
  CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: branches
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `branches` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(10) NOT NULL,
  `name` varchar(120) NOT NULL,
  `address` varchar(255) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role_id` int NOT NULL,
  `branch_id` int NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `role_id` (`role_id`),
  KEY `fk_users_branch` (`branch_id`),
  CONSTRAINT `fk_users_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: staffs
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `staffs` (
  `staffno` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `name_eng` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `post` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `mobileno` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `email` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `branch_id` int NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`staffno`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `staffs_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- Table: organization_details
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `organization_details` (
  `id` int NOT NULL AUTO_INCREMENT,
  `companyname` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `province` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `district` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `munvdc` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `wardno` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tole` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contactno` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `panno` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `registerno` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `registrationdate` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table: localgovernments
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `localgovernments` (
  `ID` int DEFAULT NULL,
  `GName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `GNameNepali` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `District` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Province` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Population` int DEFAULT NULL,
  `Area` int DEFAULT NULL,
  `GType` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `NDistrict` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `NProvince` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `PalikaType` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- Table: documents
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `doc_no` varchar(40) NOT NULL,
  `loan_account_no` varchar(50) NOT NULL,
  `customer_name` varchar(150) NOT NULL,
  `loan_type` varchar(60) NOT NULL,
  `loan_amount` decimal(15,2) NOT NULL,
  `interest_rate` decimal(5,2) DEFAULT NULL,
  `tenure_months` int DEFAULT NULL,
  `branch_id` int NOT NULL,
  `branch` varchar(100) DEFAULT NULL,
  `purpose` varchar(255) DEFAULT NULL,
  `remarks` text,
  `status` enum('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  `created_by` int NOT NULL,
  `reviewed_by` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `review_note` varchar(500) DEFAULT NULL,
  `print_count` int NOT NULL DEFAULT '0',
  `last_printed_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `doc_no` (`doc_no`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`),
  KEY `reviewed_by` (`reviewed_by`),
  KEY `idx_branch` (`branch_id`),
  CONSTRAINT `documents_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  CONSTRAINT `documents_ibfk_2` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_documents_branch` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: document_audit
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `document_audit` (
  `id` int NOT NULL AUTO_INCREMENT,
  `document_id` int NOT NULL,
  `user_id` int NOT NULL,
  `action` varchar(30) NOT NULL,
  `note` varchar(500) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_doc` (`document_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `document_audit_ibfk_1` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`) ON DELETE CASCADE,
  CONSTRAINT `document_audit_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: messages
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sender_id` int NOT NULL,
  `receiver_id` int NOT NULL,
  `body` text NOT NULL,
  `read_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pair` (`sender_id`,`receiver_id`),
  KEY `idx_receiver` (`receiver_id`,`read_at`),
  CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`),
  CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: notifications
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `type` varchar(40) NOT NULL,
  `title` varchar(150) NOT NULL,
  `body` varchar(300) DEFAULT NULL,
  `link` varchar(200) DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_id`,`is_read`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: memberdetail
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `memberdetail` (
  `MemberNo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `FullName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `FullNameEng` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Gender` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `DOB` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `MobileNo` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `MaritalStatus` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `CitizenshipNo` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `CitIssuedDistrict` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `CitIssuedDate` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `PassportNo` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `PanNo` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Province` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `District` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `MUNVDC` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `WardNo` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Tole` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `TmpProvince` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `TmpDistrict` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `TmpMUNVDC` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `TmpWardNo` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `TmpTole` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `FatherName` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `MotherName` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `GrandfatherName` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SpouseName` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `FatherInLaw` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `PhotoIm` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SignIm` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Latitude` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Longitude` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BranchID` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `EntryDate` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `ModifiedDate` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`MemberNo`),
  KEY `fk_member_createdby` (`CreatedBy`),
  CONSTRAINT `fk_member_createdby` FOREIGN KEY (`CreatedBy`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_ApprovedStatus` CHECK ((`ApprovedStatus` in (0,1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- Table: loandetail
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loandetail` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) DEFAULT NULL,
  `MemberName` varchar(255) DEFAULT NULL,
  `BusinessPAN` varchar(100) DEFAULT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `HasBusiness` tinyint(1) DEFAULT '0',
  `BusinessName` varchar(255) DEFAULT NULL,
  `IncomeSource` varchar(255) DEFAULT NULL,
  `IncomeSourceRs` varchar(255) DEFAULT NULL,
  `LoanType` varchar(100) DEFAULT NULL,
  `LoanPurpose` varchar(255) DEFAULT NULL,
  `LoanAmount` varchar(255) DEFAULT NULL,
  `HasRateOfInterest` tinyint(1) DEFAULT '0',
  `RateOfInterest` varchar(25) DEFAULT NULL,
  `LoanPeriodYear` varchar(45) DEFAULT NULL,
  `LoanPeriodMonth` varchar(45) DEFAULT NULL,
  `LoanKista` varchar(45) DEFAULT NULL,
  `HasDepositJamani` tinyint(1) DEFAULT '0',
  `JamaniMemberNo` varchar(255) DEFAULT NULL,
  `JamaniName` varchar(100) DEFAULT NULL,
  `JamaniGrandFatherName` varchar(100) DEFAULT NULL,
  `JamaniFatherName` varchar(100) DEFAULT NULL,
  `JamaniSpouseName` varchar(100) DEFAULT NULL,
  `JamaniProvince` varchar(100) DEFAULT NULL,
  `JamaniDistrict` varchar(100) DEFAULT NULL,
  `JamaniVDCMUN` varchar(100) DEFAULT NULL,
  `JamaniWardNo` varchar(100) DEFAULT NULL,
  `JamaniDOB` varchar(100) DEFAULT NULL,
  `JamaniType` varchar(100) DEFAULT NULL,
  `JamaniTypeRs` varchar(255) DEFAULT NULL,
  `HasDhitoJamani` tinyint(1) DEFAULT '0',
  `HasSakshi` tinyint(1) DEFAULT '0',
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `BranchID` varchar(10) DEFAULT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`,`LoanNo`),
  CONSTRAINT `chk_HasBusiness` CHECK ((`HasBusiness` in (0,1))),
  CONSTRAINT `chk_HasDepositJamani` CHECK ((`HasDepositJamani` in (0,1))),
  CONSTRAINT `chk_HasDhitoJamani` CHECK ((`HasDhitoJamani` in (0,1))),
  CONSTRAINT `chk_HasRateOfInterest` CHECK ((`HasRateOfInterest` in (0,1))),
  CONSTRAINT `chk_HasSakshi` CHECK ((`HasSakshi` in (0,1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: dhitojamanidetail
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `dhitojamanidetail` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) DEFAULT NULL,
  `LoanNo` varchar(255) DEFAULT NULL,
  `DhitoPerson` varchar(255) DEFAULT NULL,
  `DhitoPersonRelation` varchar(100) DEFAULT NULL,
  `DhitoFather` varchar(255) DEFAULT NULL,
  `DhitoSpouse` varchar(255) DEFAULT NULL,
  `DhitoType` varchar(255) DEFAULT NULL,
  `DhitoProvince` varchar(255) DEFAULT NULL,
  `DhitoDistrict` varchar(255) DEFAULT NULL,
  `DhitoVDCMUN` varchar(255) DEFAULT NULL,
  `DhitoWardNo` varchar(100) DEFAULT NULL,
  `DhitoBlockNo` varchar(100) DEFAULT NULL,
  `DhitoKittaNo` varchar(255) DEFAULT NULL,
  `DhitoArea` varchar(255) DEFAULT NULL,
  `Remarks` varchar(25) DEFAULT NULL,
  `BranchID` varchar(10) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: sakshidetail
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sakshidetail` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) DEFAULT NULL,
  `LoanNo` varchar(255) DEFAULT NULL,
  `SakshiPerson` varchar(100) DEFAULT NULL,
  `SakshiProvince` varchar(100) DEFAULT NULL,
  `SakshiDistrict` varchar(100) DEFAULT NULL,
  `SakshiVDCMUN` varchar(100) DEFAULT NULL,
  `SakshiWardNo` varchar(100) DEFAULT NULL,
  `SakshiAge` varchar(50) DEFAULT NULL,
  `BranchID` varchar(10) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loanrequests
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loanrequests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `IncomeSource` varchar(255) DEFAULT NULL,
  `TotalShareAmount` varchar(100) DEFAULT NULL,
  `TotalMonthlySaving` varchar(100) DEFAULT NULL,
  `MonthlySavingRate` varchar(100) DEFAULT NULL,
  `DepositUptoDate` varchar(100) DEFAULT NULL,
  `RegularSaving` varchar(100) DEFAULT NULL,
  `HasDailySaving` tinyint(1) DEFAULT '0',
  `HasChildSaving` tinyint(1) DEFAULT '0',
  `HasFixedSaving` tinyint(1) DEFAULT '0',
  `HasOtherSaving` tinyint(1) DEFAULT '0',
  `HasRemainingLoan` tinyint(1) DEFAULT '0',
  `RemainingInterest` varchar(100) DEFAULT NULL,
  `HasOptSavingTrans` tinyint(1) DEFAULT '0',
  `HasGivenDhitoOrJamani` tinyint(1) DEFAULT '0',
  `ConditionOfOldLoan` varchar(100) DEFAULT NULL,
  `OtherCondition` varchar(255) DEFAULT NULL,
  `Sifarish8LoanAmount` varchar(100) DEFAULT NULL,
  `Sifarish8LoanDate` varchar(100) DEFAULT NULL,
  `Sifarish9LoanAmount` varchar(100) DEFAULT NULL,
  `Sifarish9LoanDate` varchar(100) DEFAULT NULL,
  `UpasamitiMeetingDate` varchar(100) DEFAULT NULL,
  `UpasamitiMeetingNo` varchar(100) DEFAULT NULL,
  `UpasamitiApprovedLoanAmount` varchar(100) DEFAULT NULL,
  `UpasamitiApprovedLoanDate` varchar(100) DEFAULT NULL,
  `SanchalakMeetingDate` varchar(100) DEFAULT NULL,
  `SanchalakMeetingNo` varchar(100) DEFAULT NULL,
  `SanchalakApprovedLoanAmount` varchar(100) DEFAULT NULL,
  `SanchalakApprovedLoanDate` varchar(100) DEFAULT NULL,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loanapplications
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loanapplications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `RateOfInterest` varchar(100) DEFAULT NULL,
  `MeetingNo` varchar(100) DEFAULT NULL,
  `LoanAmount` varchar(100) DEFAULT NULL,
  `StaffPost` varchar(255) DEFAULT NULL,
  `StaffName` varchar(255) DEFAULT NULL,
  `Remarks` text,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loanrules
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loanrules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `LoanAmount` varchar(100) DEFAULT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `VisitDate` varchar(100) DEFAULT NULL,
  `AdditionalIntRate` varchar(50) DEFAULT NULL,
  `ChangeIntRate` varchar(50) DEFAULT NULL,
  `Person2` varchar(255) DEFAULT NULL,
  `StaffID` varchar(100) DEFAULT NULL,
  `StaffName` varchar(255) DEFAULT NULL,
  `StaffPost` varchar(255) DEFAULT NULL,
  `Remarks` text,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loanpratigyas
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loanpratigyas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `RateOfInterest` varchar(50) DEFAULT NULL,
  `Day1` varchar(20) DEFAULT NULL,
  `Day2` varchar(20) DEFAULT NULL,
  `AddInterest1` varchar(20) DEFAULT NULL,
  `Day3` varchar(20) DEFAULT NULL,
  `Day4` varchar(20) DEFAULT NULL,
  `AddInterest2` varchar(20) DEFAULT NULL,
  `Day5` varchar(20) DEFAULT NULL,
  `Day6` varchar(20) DEFAULT NULL,
  `AddInterest3` varchar(20) DEFAULT NULL,
  `KistaDay1` varchar(20) DEFAULT NULL,
  `Fine1` varchar(20) DEFAULT NULL,
  `KistaDay2` varchar(20) DEFAULT NULL,
  `Fine2` varchar(20) DEFAULT NULL,
  `KistaDay3` varchar(20) DEFAULT NULL,
  `Fine3` varchar(20) DEFAULT NULL,
  `ChangeableInterest` varchar(20) DEFAULT NULL,
  `StaffID` varchar(100) DEFAULT NULL,
  `StaffName` varchar(255) DEFAULT NULL,
  `StaffPost` varchar(255) DEFAULT NULL,
  `Remarks` text,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loanmanjurinaamas
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loanmanjurinaamas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `LandDhitoPersonName` varchar(255) DEFAULT NULL,
  `LandDhitoPersonProvince` varchar(100) DEFAULT NULL,
  `LandDhitoPersonDistrict` varchar(100) DEFAULT NULL,
  `LandDhitoPersonMUNVDC` varchar(255) DEFAULT NULL,
  `LandDhitoPersonWardNo` varchar(50) DEFAULT NULL,
  `LandDhitoPersonGrandfather` varchar(255) DEFAULT NULL,
  `LandDhitoPersonFather` varchar(255) DEFAULT NULL,
  `LandDhitoPersonSpouse` varchar(255) DEFAULT NULL,
  `LandDhitoPersonAge` varchar(50) DEFAULT NULL,
  `LoanPeriodYear` varchar(50) DEFAULT NULL,
  `LoanPeriodMonth` varchar(50) DEFAULT NULL,
  `LoanPurpose` varchar(255) DEFAULT NULL,
  `RateOfInterest` varchar(50) DEFAULT NULL,
  `LoanAmount` varchar(100) DEFAULT NULL,
  `LandDhitoAddress` varchar(255) DEFAULT NULL,
  `LandDhitoWardBlockNo` varchar(100) DEFAULT NULL,
  `LandDhitoKittaNo` varchar(100) DEFAULT NULL,
  `LandDhitoArea` varchar(100) DEFAULT NULL,
  `SachiName1` varchar(255) DEFAULT NULL,
  `SachiDistrict1` varchar(100) DEFAULT NULL,
  `SachiMUNVDC1` varchar(255) DEFAULT NULL,
  `SachiWardNo1` varchar(50) DEFAULT NULL,
  `SachiAge1` varchar(50) DEFAULT NULL,
  `SachiName2` varchar(255) DEFAULT NULL,
  `SachiDistrict2` varchar(100) DEFAULT NULL,
  `SachiMUNVDC2` varchar(255) DEFAULT NULL,
  `SachiWardNo2` varchar(50) DEFAULT NULL,
  `SachiAge2` varchar(50) DEFAULT NULL,
  `LegalYear` varchar(50) DEFAULT NULL,
  `LegalMonth` varchar(50) DEFAULT NULL,
  `LegalDay` varchar(50) DEFAULT NULL,
  `LegalDayOfWeek` varchar(50) DEFAULT NULL,
  `StaffID` varchar(100) DEFAULT NULL,
  `StaffName` varchar(255) DEFAULT NULL,
  `StaffPost` varchar(255) DEFAULT NULL,
  `Remarks` text,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loanpariwarikswikritis
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loanpariwarikswikritis` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `RelativeGrandfatherName` varchar(255) DEFAULT NULL,
  `RelativeFatherName` varchar(255) DEFAULT NULL,
  `RelativeSpouseName` varchar(255) DEFAULT NULL,
  `RelativeName` varchar(255) NOT NULL,
  `Relationship` varchar(100) DEFAULT NULL,
  `LoanAmount` varchar(100) DEFAULT NULL,
  `RateOfInterest` varchar(50) DEFAULT NULL,
  `LoanPurpose` varchar(255) DEFAULT NULL,
  `LoanPeriodYear` varchar(50) DEFAULT NULL,
  `LoanPeriodMonth` varchar(50) DEFAULT NULL,
  `LegalYear` varchar(50) DEFAULT NULL,
  `LegalMonth` varchar(50) DEFAULT NULL,
  `LegalDay` varchar(50) DEFAULT NULL,
  `LegalDayOfWeek` varchar(50) DEFAULT NULL,
  `LoanBhibhagPramukh` varchar(255) DEFAULT NULL,
  `KaryalayaPramukh` varchar(255) DEFAULT NULL,
  `StaffID` varchar(100) DEFAULT NULL,
  `StaffName` varchar(255) DEFAULT NULL,
  `StaffPost` varchar(255) DEFAULT NULL,
  `Remarks` text,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loanbektigatjamanis
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loanbektigatjamanis` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `BorrowerName` varchar(255) DEFAULT NULL,
  `BorrowerGrandfatherName` varchar(255) DEFAULT NULL,
  `BorrowerFatherName` varchar(255) DEFAULT NULL,
  `BorrowerSpouseName` varchar(255) DEFAULT NULL,
  `BorrowerProvince` varchar(100) DEFAULT NULL,
  `BorrowerDistrict` varchar(100) DEFAULT NULL,
  `BorrowerPalika` varchar(150) DEFAULT NULL,
  `BorrowerWard` varchar(50) DEFAULT NULL,
  `BorrowerAge` varchar(50) DEFAULT NULL,
  `BorrowerCitizenshipNo` varchar(100) DEFAULT NULL,
  `BorrowerCitizenshipDistrict` varchar(100) DEFAULT NULL,
  `BorrowerCitizenshipPalika` varchar(150) DEFAULT NULL,
  `BorrowerCitizenshipWard` varchar(50) DEFAULT NULL,
  `BorrowerCitizenshipDate` varchar(100) DEFAULT NULL,
  `LoanPurpose` varchar(255) DEFAULT NULL,
  `LoanAmount` varchar(100) DEFAULT NULL,
  `LoanAmountWords` varchar(255) DEFAULT NULL,
  `LoanDate` varchar(100) DEFAULT NULL,
  `JamaniName` varchar(255) NOT NULL,
  `JamaniGrandfatherName` varchar(255) DEFAULT NULL,
  `JamaniFatherName` varchar(255) DEFAULT NULL,
  `JamaniSpouseName` varchar(255) DEFAULT NULL,
  `JamaniProvince` varchar(100) DEFAULT NULL,
  `JamaniDistrict` varchar(100) DEFAULT NULL,
  `JamaniPalika` varchar(150) DEFAULT NULL,
  `JamaniWard` varchar(50) DEFAULT NULL,
  `JamaniAge` varchar(50) DEFAULT NULL,
  `JamaniMemberNo` varchar(100) DEFAULT NULL,
  `JamaniCitizenshipNo` varchar(100) DEFAULT NULL,
  `SakshiName1` varchar(255) DEFAULT NULL,
  `SakshiDistrict1` varchar(100) DEFAULT NULL,
  `SakshiPalika1` varchar(150) DEFAULT NULL,
  `SakshiWardNo1` varchar(50) DEFAULT NULL,
  `SakshiAge1` varchar(50) DEFAULT NULL,
  `SakshiRelation1` varchar(255) DEFAULT NULL,
  `SakshiName2` varchar(255) DEFAULT NULL,
  `SakshiDistrict2` varchar(100) DEFAULT NULL,
  `SakshiPalika2` varchar(150) DEFAULT NULL,
  `SakshiWardNo2` varchar(50) DEFAULT NULL,
  `SakshiAge2` varchar(50) DEFAULT NULL,
  `SakshiRelation2` varchar(255) DEFAULT NULL,
  `LegalYear` varchar(50) DEFAULT NULL,
  `LegalMonth` varchar(50) DEFAULT NULL,
  `LegalDay` varchar(50) DEFAULT NULL,
  `LegalDayOfWeek` varchar(50) DEFAULT NULL,
  `LoanBhibhagPramukh` varchar(255) DEFAULT NULL,
  `Bhyabasthapak` varchar(255) DEFAULT NULL,
  `StaffID` varchar(100) DEFAULT NULL,
  `StaffName` varchar(255) DEFAULT NULL,
  `StaffPost` varchar(255) DEFAULT NULL,
  `Remarks` text,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loandhitotamasuks
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loandhitotamasuks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `SahakariAin` varchar(100) DEFAULT '२०४८',
  `JillaSahakariAddress` varchar(150) DEFAULT NULL,
  `BorrowerName` varchar(255) DEFAULT NULL,
  `BorrowerGrandfatherName` varchar(255) DEFAULT NULL,
  `BorrowerFatherName` varchar(255) DEFAULT NULL,
  `BorrowerProvince` varchar(100) DEFAULT NULL,
  `BorrowerDistrict` varchar(100) DEFAULT NULL,
  `BorrowerPalika` varchar(150) DEFAULT NULL,
  `BorrowerWard` varchar(50) DEFAULT NULL,
  `BorrowerTmpProvince` varchar(100) DEFAULT NULL,
  `BorrowerTmpDistrict` varchar(100) DEFAULT NULL,
  `BorrowerTmpPalika` varchar(150) DEFAULT NULL,
  `BorrowerTmpWard` varchar(50) DEFAULT NULL,
  `BorrowerCitizenshipNo` varchar(100) DEFAULT NULL,
  `BorrowerCitizenshipDate` varchar(100) DEFAULT NULL,
  `BorrowerCitizenshipDistrict` varchar(100) DEFAULT NULL,
  `BorrowerAge` varchar(50) DEFAULT NULL,
  `LoanPurpose` varchar(255) DEFAULT NULL,
  `LoanApplicationDate` varchar(100) DEFAULT NULL,
  `LoanAmount` varchar(100) DEFAULT NULL,
  `LoanAmountWords` varchar(255) DEFAULT NULL,
  `RateOfInterest` varchar(50) DEFAULT NULL,
  `LoanPeriodYear` varchar(50) DEFAULT NULL,
  `LoanPeriodMonth` varchar(50) DEFAULT NULL,
  `LoanKista` varchar(50) DEFAULT NULL,
  `DhitoPerson` varchar(255) DEFAULT NULL,
  `DhitoDistrict` varchar(100) DEFAULT NULL,
  `DhitoVDCMUN` varchar(150) DEFAULT NULL,
  `DhitoWardNo` varchar(50) DEFAULT NULL,
  `DhitoKittaNo` varchar(100) DEFAULT NULL,
  `DhitoArea` varchar(100) DEFAULT NULL,
  `DhitoRemarks` text,
  `DhitoItems` json DEFAULT NULL,
  `SakshiName1` varchar(255) DEFAULT NULL,
  `SakshiDistrict1` varchar(100) DEFAULT NULL,
  `SakshiPalika1` varchar(150) DEFAULT NULL,
  `SakshiWardNo1` varchar(50) DEFAULT NULL,
  `SakshiMemberNo1` varchar(100) DEFAULT NULL,
  `SakshiName2` varchar(255) DEFAULT NULL,
  `SakshiDistrict2` varchar(100) DEFAULT NULL,
  `SakshiPalika2` varchar(150) DEFAULT NULL,
  `SakshiWardNo2` varchar(50) DEFAULT NULL,
  `SakshiMemberNo2` varchar(100) DEFAULT NULL,
  `LegalYear` varchar(50) DEFAULT NULL,
  `LegalMonth` varchar(50) DEFAULT NULL,
  `LegalDay` varchar(50) DEFAULT NULL,
  `LegalDayOfWeek` varchar(50) DEFAULT NULL,
  `LoanBhibhagPramukh` varchar(255) DEFAULT NULL,
  `Byabasthapak` varchar(255) DEFAULT NULL,
  `StaffID` varchar(100) DEFAULT NULL,
  `StaffName` varchar(255) DEFAULT NULL,
  `StaffPost` varchar(255) DEFAULT NULL,
  `Remarks` text,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loanpersonaltamasuks
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loanpersonaltamasuks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `LoanNo` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `EntryDate` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SahakariAin` varchar(100) COLLATE utf8mb4_general_ci DEFAULT '२०४८',
  `JillaSahakariAddress` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerGrandfatherName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerFatherName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerProvince` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerDistrict` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerPalika` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerWard` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerTmpProvince` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerTmpDistrict` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerTmpPalika` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerTmpWard` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerCitizenshipNo` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerCitizenshipDate` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerCitizenshipDistrict` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerAge` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LoanPurpose` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LoanApplicationDate` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LoanAmount` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LoanAmountWords` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `RateOfInterest` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LoanPeriodYear` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LoanPeriodMonth` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LoanKista` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `JamaniName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `JamaniMemberNo` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `JamaniAddress` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `JamaniAmount` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `JamaniRemarks` text COLLATE utf8mb4_general_ci,
  `JamaniItems` json DEFAULT NULL,
  `SakshiName1` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SakshiDistrict1` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SakshiPalika1` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SakshiWardNo1` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SakshiMemberNo1` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SakshiName2` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SakshiDistrict2` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SakshiPalika2` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SakshiWardNo2` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `SakshiMemberNo2` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LegalYear` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LegalMonth` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LegalDay` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LegalDayOfWeek` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LoanBhibhagPramukh` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Byabasthapak` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `StaffID` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `StaffName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `StaffPost` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Remarks` text COLLATE utf8mb4_general_ci,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- Table: loanpurposeofloans
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loanpurposeofloans` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `BorrowerName` varchar(255) DEFAULT NULL,
  `BorrowerAddress` varchar(255) DEFAULT NULL,
  `LoanPurpose` varchar(255) DEFAULT NULL,
  `LoanAmount` varchar(100) DEFAULT NULL,
  `LoanAmountWords` varchar(255) DEFAULT NULL,
  `IncomeSource` varchar(255) DEFAULT 'नोकरी',
  `LoanPurposeCategory` varchar(255) DEFAULT '(झ) घरायसी/सामाजिक कार्य ऋण',
  `LoanPurposeDetail1` text,
  `LoanPurposeDetail2` text,
  `OtherDetail` text,
  `Remarks` text,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loanmalpotapplications
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loanmalpotapplications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `RegisterNo` varchar(100) DEFAULT NULL,
  `ChalaaniNo` varchar(100) NOT NULL,
  `MalpotAddress` varchar(255) DEFAULT NULL,
  `BorrowerName` varchar(255) DEFAULT NULL,
  `SpouseName` varchar(255) DEFAULT NULL,
  `LoanAmount` varchar(100) DEFAULT NULL,
  `LoanAmountWords` varchar(255) DEFAULT NULL,
  `StaffName` varchar(255) DEFAULT NULL,
  `LandHolderPersonNameAndAddress1` text,
  `LandHolderFatherName1` varchar(255) DEFAULT NULL,
  `LandHolderGrandfatherName1` varchar(255) DEFAULT NULL,
  `LandAddress1` varchar(255) DEFAULT NULL,
  `LandWardNoBlockNo1` varchar(100) DEFAULT NULL,
  `LandKittaNo1` varchar(100) DEFAULT NULL,
  `LandArea1` varchar(100) DEFAULT NULL,
  `LandHolderPersonNameAndAddress2` text,
  `LandHolderFatherName2` varchar(255) DEFAULT NULL,
  `LandHolderGrandfatherName2` varchar(255) DEFAULT NULL,
  `LandAddress2` varchar(255) DEFAULT NULL,
  `LandWardNoBlockNo2` varchar(100) DEFAULT NULL,
  `LandKittaNo2` varchar(100) DEFAULT NULL,
  `LandArea2` varchar(100) DEFAULT NULL,
  `PratinidhiName` varchar(255) DEFAULT NULL,
  `PratinidhiAddress` varchar(255) DEFAULT NULL,
  `PratinidhiCitNo` varchar(100) DEFAULT NULL,
  `PratinidhiCitIssuedDateAndPlace` varchar(255) DEFAULT NULL,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loannaapisakhaapplications
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loannaapisakhaapplications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) NOT NULL,
  `LoanNo` varchar(255) NOT NULL,
  `EntryDate` varchar(100) DEFAULT NULL,
  `RegisterNo` varchar(100) DEFAULT NULL,
  `ChalaaniNo` varchar(100) NOT NULL,
  `NaapiAddress` varchar(255) DEFAULT NULL,
  `Map1` varchar(255) DEFAULT NULL,
  `Map2` varchar(255) DEFAULT NULL,
  `LoanBhibhagPramukh` varchar(255) DEFAULT NULL,
  `LandHolderPersonName1` text,
  `LandHolderFatherName1` varchar(255) DEFAULT NULL,
  `LandHolderGrandfatherName1` varchar(255) DEFAULT NULL,
  `LandAddress1` varchar(255) DEFAULT NULL,
  `LandWardNoBlockNo1` varchar(100) DEFAULT NULL,
  `LandKittaNo1` varchar(100) DEFAULT NULL,
  `LandArea1` varchar(100) DEFAULT NULL,
  `LandHolderPersonName2` text,
  `LandHolderFatherName2` varchar(255) DEFAULT NULL,
  `LandHolderGrandfatherName2` varchar(255) DEFAULT NULL,
  `LandAddress2` varchar(255) DEFAULT NULL,
  `LandWardNoBlockNo2` varchar(100) DEFAULT NULL,
  `LandKittaNo2` varchar(100) DEFAULT NULL,
  `LandArea2` varchar(100) DEFAULT NULL,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Table: loananalysis5c
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loananalysis5c` (
  `id` int NOT NULL AUTO_INCREMENT,
  `MemberNo` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `LoanNo` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `EntryDate` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `BorrowerName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LoanPurpose` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `LoanAmount` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `CollateralOwnerRelation` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `CollateralOwnerName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ScoresJson` json DEFAULT NULL,
  `CapacityScore` decimal(6,2) DEFAULT '0.00',
  `CharacterScore` decimal(6,2) DEFAULT '0.00',
  `CollateralScore` decimal(6,2) DEFAULT '0.00',
  `CapitalScore` decimal(6,2) DEFAULT '0.00',
  `ConditionScore` decimal(6,2) DEFAULT '0.00',
  `FullMarks` decimal(6,2) DEFAULT '100.00',
  `TotalScore` decimal(6,2) DEFAULT '0.00',
  `Percentage` decimal(6,2) DEFAULT '0.00',
  `DecisionTier` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `DecisionText` text COLLATE utf8mb4_general_ci,
  `Remarks` text COLLATE utf8mb4_general_ci,
  `RecommenderName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `RecommenderPost` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `RecommenderDate` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ApproverName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ApproverPost` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ApproverDate` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ApprovedStatus` tinyint(1) DEFAULT '0',
  `ApprovedBy` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ApprovedAt` datetime DEFAULT NULL,
  `BranchID` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `CreatedBy` int DEFAULT NULL,
  `CreatedByName` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `Created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_member` (`MemberNo`),
  KEY `idx_loan` (`LoanNo`),
  KEY `idx_branch` (`BranchID`),
  KEY `idx_approved` (`ApprovedStatus`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- Table: schema_migrations (multi-tenant migration tracking)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `schema_migrations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `filename` varchar(255) NOT NULL,
  `checksum` varchar(64) NOT NULL,
  `applied_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_filename` (`filename`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
