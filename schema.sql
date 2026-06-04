-- ─── Chart of Accounts ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS chart_of_accounts (
    account_code    VARCHAR(20) PRIMARY KEY,
    account_name    VARCHAR(200) NOT NULL,
    account_type    VARCHAR(50) NOT NULL,  -- REVENUE, COGS, OPEX, ASSET, LIABILITY, EQUITY
    account_group   VARCHAR(100),          -- e.g. 'Sales Revenue', 'Direct Labour'
    pnl_category    VARCHAR(50),           -- REVENUE, COGS, OPEX (null if not PnL)
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ─── General Ledger ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS general_ledger (
    id              SERIAL PRIMARY KEY,
    txn_date        DATE NOT NULL,
    account_code    VARCHAR(20) REFERENCES chart_of_accounts(account_code),
    description     VARCHAR(500),
    debit           NUMERIC(18,2) DEFAULT 0,
    credit          NUMERIC(18,2) DEFAULT 0,
    reference       VARCHAR(100),  -- invoice/journal number
    category        VARCHAR(100),  -- SaaS, Services
    region          VARCHAR(100),  -- APAC, EMEA, Americas
    created_at      TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gl_date         ON general_ledger(txn_date);
CREATE INDEX IF NOT EXISTS idx_gl_account      ON general_ledger(account_code);
CREATE INDEX IF NOT EXISTS idx_gl_category     ON general_ledger(category);
CREATE INDEX IF NOT EXISTS idx_gl_region       ON general_ledger(region);

-- ─── Chart of Accounts seed data ─────────────────────────────
INSERT INTO chart_of_accounts (account_code, account_name, account_type, account_group, pnl_category) VALUES
  ('4000', 'SaaS Revenue',              'REVENUE', 'Sales Revenue',    'REVENUE'),
  ('4010', 'Services Revenue',          'REVENUE', 'Sales Revenue',    'REVENUE'),
  ('4020', 'Consulting Revenue',        'REVENUE', 'Sales Revenue',    'REVENUE'),
  ('5000', 'Direct Labour',             'COGS',    'Cost of Goods',    'COGS'),
  ('5010', 'Cloud Infrastructure',      'COGS',    'Cost of Goods',    'COGS'),
  ('5020', 'Third Party Licenses',      'COGS',    'Cost of Goods',    'COGS'),
  ('6000', 'Salaries & Wages',          'OPEX',    'Personnel',        'OPEX'),
  ('6010', 'Marketing & Advertising',   'OPEX',    'Sales & Marketing','OPEX'),
  ('6020', 'Rent & Utilities',          'OPEX',    'Facilities',       'OPEX'),
  ('6030', 'Software Subscriptions',    'OPEX',    'Technology',       'OPEX'),
  ('6040', 'Travel & Entertainment',    'OPEX',    'General & Admin',  'OPEX'),
  ('6050', 'Professional Fees',         'OPEX',    'General & Admin',  'OPEX'),
  ('7000', 'Income Tax Expense',        'OPEX',    'Tax',              'OPEX');

-- ─── General Ledger seed data ─────────────────────────────────
INSERT INTO general_ledger (txn_date, account_code, description, debit, credit, reference, category, region) VALUES
-- Jan 2024
('2024-01-15','4000','SaaS subscription revenue Jan',      0,900000,'INV-001','SaaS','APAC'),
('2024-01-15','4010','Services revenue Jan',               0,300000,'INV-002','Services','EMEA'),
('2024-01-31','5000','Direct labour cost Jan',         180000,0,'JNL-001','SaaS','APAC'),
('2024-01-31','5010','Cloud infra Jan',                150000,0,'JNL-002','SaaS','APAC'),
('2024-01-31','5020','Third party licenses Jan',        150000,0,'JNL-003','Services','EMEA'),
('2024-01-31','6000','Salaries Jan',                   120000,0,'JNL-004','SaaS','APAC'),
('2024-01-31','6010','Marketing Jan',                   50000,0,'JNL-005','SaaS','APAC'),
('2024-01-31','6020','Rent Jan',                        40000,0,'JNL-006','SaaS','APAC'),
('2024-01-31','6030','Software subs Jan',               20000,0,'JNL-007','SaaS','APAC'),
('2024-01-31','7000','Tax provision Jan',               10000,0,'JNL-008','SaaS','APAC'),
-- Feb 2024
('2024-02-15','4000','SaaS subscription revenue Feb',      0,980000,'INV-003','SaaS','APAC'),
('2024-02-15','4010','Services revenue Feb',               0,370000,'INV-004','Services','EMEA'),
('2024-02-28','5000','Direct labour Feb',              195000,0,'JNL-009','SaaS','APAC'),
('2024-02-28','5010','Cloud infra Feb',                160000,0,'JNL-010','SaaS','APAC'),
('2024-02-28','5020','Third party licenses Feb',        165000,0,'JNL-011','Services','EMEA'),
('2024-02-28','6000','Salaries Feb',                   125000,0,'JNL-012','SaaS','APAC'),
('2024-02-28','6010','Marketing Feb',                   55000,0,'JNL-013','SaaS','APAC'),
('2024-02-28','6020','Rent Feb',                        40000,0,'JNL-014','SaaS','APAC'),
('2024-02-28','6030','Software subs Feb',               22000,0,'JNL-015','SaaS','APAC'),
('2024-02-28','7000','Tax provision Feb',               18000,0,'JNL-016','SaaS','APAC'),
-- Mar 2024
('2024-03-15','4000','SaaS revenue Mar',                   0,850000,'INV-005','SaaS','Americas'),
('2024-03-15','4020','Consulting revenue Mar',             0,330000,'INV-006','Services','EMEA'),
('2024-03-31','5000','Direct labour Mar',              170000,0,'JNL-017','SaaS','Americas'),
('2024-03-31','5010','Cloud infra Mar',                145000,0,'JNL-018','SaaS','Americas'),
('2024-03-31','5020','Third party licenses Mar',        145000,0,'JNL-019','Services','EMEA'),
('2024-03-31','6000','Salaries Mar',                   115000,0,'JNL-020','SaaS','Americas'),
('2024-03-31','6010','Marketing Mar',                   48000,0,'JNL-021','SaaS','Americas'),
('2024-03-31','6020','Rent Mar',                        40000,0,'JNL-022','SaaS','Americas'),
('2024-03-31','6030','Software subs Mar',               19000,0,'JNL-023','SaaS','Americas'),
('2024-03-31','7000','Tax provision Mar',               18000,0,'JNL-024','SaaS','Americas'),
-- Apr 2024
('2024-04-15','4000','SaaS revenue Apr',                   0,1050000,'INV-007','SaaS','APAC'),
('2024-04-15','4010','Services revenue Apr',               0,370000,'INV-008','Services','EMEA'),
('2024-04-30','5000','Direct labour Apr',              210000,0,'JNL-025','SaaS','APAC'),
('2024-04-30','5010','Cloud infra Apr',                175000,0,'JNL-026','SaaS','APAC'),
('2024-04-30','5020','Third party licenses Apr',        165000,0,'JNL-027','Services','EMEA'),
('2024-04-30','6000','Salaries Apr',                   135000,0,'JNL-028','SaaS','APAC'),
('2024-04-30','6010','Marketing Apr',                   58000,0,'JNL-029','SaaS','APAC'),
('2024-04-30','6020','Rent Apr',                        42000,0,'JNL-030','SaaS','APAC'),
('2024-04-30','6030','Software subs Apr',               22000,0,'JNL-031','SaaS','APAC'),
('2024-04-30','7000','Tax provision Apr',               18000,0,'JNL-032','SaaS','APAC'),
-- May 2024
('2024-05-15','4000','SaaS revenue May',                   0,1120000,'INV-009','SaaS','Americas'),
('2024-05-15','4010','Services revenue May',               0,380000,'INV-010','Services','EMEA'),
('2024-05-31','5000','Direct labour May',              224000,0,'JNL-033','SaaS','Americas'),
('2024-05-31','5010','Cloud infra May',                185000,0,'JNL-034','SaaS','Americas'),
('2024-05-31','5020','Third party licenses May',        171000,0,'JNL-035','Services','EMEA'),
('2024-05-31','6000','Salaries May',                   142000,0,'JNL-036','SaaS','Americas'),
('2024-05-31','6010','Marketing May',                   62000,0,'JNL-037','SaaS','Americas'),
('2024-05-31','6020','Rent May',                        42000,0,'JNL-038','SaaS','Americas'),
('2024-05-31','6030','Software subs May',               24000,0,'JNL-039','SaaS','Americas'),
('2024-05-31','7000','Tax provision May',               20000,0,'JNL-040','SaaS','Americas'),
-- Jun 2024
('2024-06-15','4000','SaaS revenue Jun',                   0,1020000,'INV-011','SaaS','APAC'),
('2024-06-15','4020','Consulting revenue Jun',             0,360000,'INV-012','Services','EMEA'),
('2024-06-30','5000','Direct labour Jun',              204000,0,'JNL-041','SaaS','APAC'),
('2024-06-30','5010','Cloud infra Jun',                170000,0,'JNL-042','SaaS','APAC'),
('2024-06-30','5020','Third party licenses Jun',        156000,0,'JNL-043','Services','EMEA'),
('2024-06-30','6000','Salaries Jun',                   130000,0,'JNL-044','SaaS','APAC'),
('2024-06-30','6010','Marketing Jun',                   58000,0,'JNL-045','SaaS','APAC'),
('2024-06-30','6020','Rent Jun',                        42000,0,'JNL-046','SaaS','APAC'),
('2024-06-30','6030','Software subs Jun',               22000,0,'JNL-047','SaaS','APAC'),
('2024-06-30','7000','Tax provision Jun',               13000,0,'JNL-048','SaaS','APAC'),
-- Jul 2024
('2024-07-15','4000','SaaS revenue Jul',                   0,1200000,'INV-013','SaaS','Americas'),
('2024-07-15','4010','Services revenue Jul',               0,400000,'INV-014','Services','APAC'),
('2024-07-31','5000','Direct labour Jul',              240000,0,'JNL-049','SaaS','Americas'),
('2024-07-31','5010','Cloud infra Jul',                200000,0,'JNL-050','SaaS','Americas'),
('2024-07-31','5020','Third party licenses Jul',        180000,0,'JNL-051','Services','APAC'),
('2024-07-31','6000','Salaries Jul',                   152000,0,'JNL-052','SaaS','Americas'),
('2024-07-31','6010','Marketing Jul',                   68000,0,'JNL-053','SaaS','Americas'),
('2024-07-31','6020','Rent Jul',                        44000,0,'JNL-054','SaaS','Americas'),
('2024-07-31','6030','Software subs Jul',               26000,0,'JNL-055','SaaS','Americas'),
('2024-07-31','7000','Tax provision Jul',               20000,0,'JNL-056','SaaS','Americas'),
-- Aug 2024
('2024-08-15','4000','SaaS revenue Aug',                   0,1150000,'INV-015','SaaS','APAC'),
('2024-08-15','4010','Services revenue Aug',               0,400000,'INV-016','Services','EMEA'),
('2024-08-31','5000','Direct labour Aug',              230000,0,'JNL-057','SaaS','APAC'),
('2024-08-31','5010','Cloud infra Aug',                190000,0,'JNL-058','SaaS','APAC'),
('2024-08-31','5020','Third party licenses Aug',        180000,0,'JNL-059','Services','EMEA'),
('2024-08-31','6000','Salaries Aug',                   148000,0,'JNL-060','SaaS','APAC'),
('2024-08-31','6010','Marketing Aug',                   65000,0,'JNL-061','SaaS','APAC'),
('2024-08-31','6020','Rent Aug',                        44000,0,'JNL-062','SaaS','APAC'),
('2024-08-31','6030','Software subs Aug',               25000,0,'JNL-063','SaaS','APAC'),
('2024-08-31','7000','Tax provision Aug',               18000,0,'JNL-064','SaaS','APAC'),
-- Sep 2024
('2024-09-15','4000','SaaS revenue Sep',                   0,1100000,'INV-017','SaaS','Americas'),
('2024-09-15','4020','Consulting revenue Sep',             0,380000,'INV-018','Services','APAC'),
('2024-09-30','5000','Direct labour Sep',              220000,0,'JNL-065','SaaS','Americas'),
('2024-09-30','5010','Cloud infra Sep',                182000,0,'JNL-066','SaaS','Americas'),
('2024-09-30','5020','Third party licenses Sep',        173000,0,'JNL-067','Services','APAC'),
('2024-09-30','6000','Salaries Sep',                   142000,0,'JNL-068','SaaS','Americas'),
('2024-09-30','6010','Marketing Sep',                   62000,0,'JNL-069','SaaS','Americas'),
('2024-09-30','6020','Rent Sep',                        44000,0,'JNL-070','SaaS','Americas'),
('2024-09-30','6030','Software subs Sep',               25000,0,'JNL-071','SaaS','Americas'),
('2024-09-30','7000','Tax provision Sep',               12000,0,'JNL-072','SaaS','Americas'),
-- Oct 2024
('2024-10-15','4000','SaaS revenue Oct',                   0,1280000,'INV-019','SaaS','APAC'),
('2024-10-15','4010','Services revenue Oct',               0,420000,'INV-020','Services','EMEA'),
('2024-10-31','5000','Direct labour Oct',              256000,0,'JNL-073','SaaS','APAC'),
('2024-10-31','5010','Cloud infra Oct',                212000,0,'JNL-074','SaaS','APAC'),
('2024-10-31','5020','Third party licenses Oct',        192000,0,'JNL-075','Services','EMEA'),
('2024-10-31','6000','Salaries Oct',                   162000,0,'JNL-076','SaaS','APAC'),
('2024-10-31','6010','Marketing Oct',                   72000,0,'JNL-077','SaaS','APAC'),
('2024-10-31','6020','Rent Oct',                        46000,0,'JNL-078','SaaS','APAC'),
('2024-10-31','6030','Software subs Oct',               28000,0,'JNL-079','SaaS','APAC'),
('2024-10-31','7000','Tax provision Oct',               22000,0,'JNL-080','SaaS','APAC'),
-- Nov 2024
('2024-11-15','4000','SaaS revenue Nov',                   0,1320000,'INV-021','SaaS','Americas'),
('2024-11-15','4010','Services revenue Nov',               0,430000,'INV-022','Services','APAC'),
('2024-11-30','5000','Direct labour Nov',              264000,0,'JNL-081','SaaS','Americas'),
('2024-11-30','5010','Cloud infra Nov',                218000,0,'JNL-082','SaaS','Americas'),
('2024-11-30','5020','Third party licenses Nov',        198000,0,'JNL-083','Services','APAC'),
('2024-11-30','6000','Salaries Nov',                   166000,0,'JNL-084','SaaS','Americas'),
('2024-11-30','6010','Marketing Nov',                   74000,0,'JNL-085','SaaS','Americas'),
('2024-11-30','6020','Rent Nov',                        46000,0,'JNL-086','SaaS','Americas'),
('2024-11-30','6030','Software subs Nov',               28000,0,'JNL-087','SaaS','Americas'),
('2024-11-30','7000','Tax provision Nov',               26000,0,'JNL-088','SaaS','Americas'),
-- Dec 2024
('2024-12-15','4000','SaaS revenue Dec',                   0,1380000,'INV-023','SaaS','APAC'),
('2024-12-15','4020','Consulting revenue Dec',             0,440000,'INV-024','Services','EMEA'),
('2024-12-31','5000','Direct labour Dec',              276000,0,'JNL-089','SaaS','APAC'),
('2024-12-31','5010','Cloud infra Dec',                228000,0,'JNL-090','SaaS','APAC'),
('2024-12-31','5020','Third party licenses Dec',        206000,0,'JNL-091','Services','EMEA'),
('2024-12-31','6000','Salaries Dec',                   174000,0,'JNL-092','SaaS','APAC'),
('2024-12-31','6010','Marketing Dec',                   78000,0,'JNL-093','SaaS','APAC'),
('2024-12-31','6020','Rent Dec',                        48000,0,'JNL-094','SaaS','APAC'),
('2024-12-31','6030','Software subs Dec',               30000,0,'JNL-095','SaaS','APAC'),
('2024-12-31','7000','Tax provision Dec',               28000,0,'JNL-096','SaaS','APAC');