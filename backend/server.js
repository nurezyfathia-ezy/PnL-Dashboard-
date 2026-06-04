const express = require('express');
const cors    = require('cors');
const knex    = require('knex')({
  client: 'pg',
  connection: {
    host:     'localhost',
    port:     5432,
    database: 'finance_db',
    user:     'postgres',
    password: '020809',  // ← your postgres password
  }
});

const app = express();
app.use(cors());
app.use(express.json());

// ─── Helper: PnL view from GL + COA merge ───────────────────
function pnlQuery({ dateFrom, dateTo, category, region, groupBy }) {
  const truncUnit = groupBy === 'quarter' ? 'quarter' : 'month';
  const dateLabel = groupBy === 'quarter'
    ? `TO_CHAR(DATE_TRUNC('quarter', gl.txn_date), 'YYYY-"Q"Q')`
    : `TO_CHAR(DATE_TRUNC('month',   gl.txn_date), 'YYYY-MM-DD')`;

  let q = knex('general_ledger as gl')
    .join('chart_of_accounts as coa', 'gl.account_code', 'coa.account_code')
    .whereNotNull('coa.pnl_category')
    .select(
      knex.raw(`${dateLabel} as date`),
      knex.raw(`DATE_TRUNC('${truncUnit}', gl.txn_date) as date_sort`),
      knex.raw(`
        SUM(CASE WHEN coa.pnl_category = 'REVENUE' THEN gl.credit - gl.debit ELSE 0 END) as revenue
      `),
      knex.raw(`
        SUM(CASE WHEN coa.pnl_category = 'COGS' THEN gl.debit - gl.credit ELSE 0 END) as cogs
      `),
      knex.raw(`
        SUM(CASE WHEN coa.pnl_category = 'OPEX' THEN gl.debit - gl.credit ELSE 0 END) as operating_expenses
      `)
    )
    .groupByRaw(`${dateLabel}, DATE_TRUNC('${truncUnit}', gl.txn_date)`)
    .orderBy('date_sort');

  if (dateFrom) q = q.where('gl.txn_date', '>=', dateFrom);
  if (dateTo)   q = q.where('gl.txn_date', '<=', dateTo);
  if (category) q = q.where('gl.category', category);
  if (region)   q = q.where('gl.region',   region);

  return q;
}

// ─── GET /api/pnl ────────────────────────────────────────────
app.get('/api/pnl', async (req, res) => {
  try {
    const { dateFrom, dateTo, category, region, groupBy } = req.query;
    const rows = await pnlQuery({ dateFrom, dateTo, category, region, groupBy });

    const result = rows.map(r => {
      const revenue  = +r.revenue  || 0;
      const cogs     = +r.cogs     || 0;
      const opex     = +r.operating_expenses || 0;
      const gross    = revenue - cogs;
      const ebitda   = gross - opex;
      const tax      = 0; // tax already inside opex (account 7000)
      const netIncome = ebitda;
      return {
        date:               r.date,
        revenue:            revenue.toFixed(2),
        cogs:               cogs.toFixed(2),
        grossProfit:        gross.toFixed(2),
        operatingExpenses:  opex.toFixed(2),
        ebitda:             ebitda.toFixed(2),
        netIncome:          netIncome.toFixed(2),
      };
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/pnl/summary ────────────────────────────────────
app.get('/api/pnl/summary', async (req, res) => {
  try {
    const { dateFrom, dateTo, category, region } = req.query;
    const rows = await pnlQuery({ dateFrom, dateTo, category, region, groupBy: 'month' });

    let totalRevenue = 0, totalCogs = 0, totalOpex = 0;
    rows.forEach(r => {
      totalRevenue += +r.revenue || 0;
      totalCogs    += +r.cogs    || 0;
      totalOpex    += +r.operating_expenses || 0;
    });
    const grossProfit = totalRevenue - totalCogs;
    const ebitda      = grossProfit  - totalOpex;

    res.json({
      totalRevenue,
      grossProfitMargin: totalRevenue ? (grossProfit / totalRevenue) * 100 : 0,
      ebitdaMargin:      totalRevenue ? (ebitda      / totalRevenue) * 100 : 0,
      netMargin:         totalRevenue ? (ebitda      / totalRevenue) * 100 : 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/pnl/categories ─────────────────────────────────
app.get('/api/pnl/categories', async (req, res) => {
  try {
    const rows = await knex('general_ledger').distinct('category').whereNotNull('category').orderBy('category');
    res.json(rows.map(r => r.category));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/pnl/regions ────────────────────────────────────
app.get('/api/pnl/regions', async (req, res) => {
  try {
    const rows = await knex('general_ledger').distinct('region').whereNotNull('region').orderBy('region');
    res.json(rows.map(r => r.region));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/gl — raw general ledger entries ─────────────────
app.get('/api/gl', async (req, res) => {
  try {
    const { dateFrom, dateTo, account, category, region } = req.query;
    let q = knex('general_ledger as gl')
      .join('chart_of_accounts as coa', 'gl.account_code', 'coa.account_code')
      .select(
        'gl.txn_date', 'gl.account_code', 'coa.account_name',
        'coa.account_type', 'coa.pnl_category',
        'gl.description', 'gl.debit', 'gl.credit',
        'gl.reference', 'gl.category', 'gl.region'
      )
      .orderBy('gl.txn_date');
    if (dateFrom)  q = q.where('gl.txn_date',    '>=', dateFrom);
    if (dateTo)    q = q.where('gl.txn_date',    '<=', dateTo);
    if (account)   q = q.where('gl.account_code', account);
    if (category)  q = q.where('gl.category',     category);
    if (region)    q = q.where('gl.region',        region);
    res.json(await q);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/coa — chart of accounts ────────────────────────
app.get('/api/coa', async (req, res) => {
  try {
    const rows = await knex('chart_of_accounts').orderBy('account_code');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/export/csv — full PnL as CSV ───────────────────
app.get('/api/export/csv', async (req, res) => {
  try {
    const { dateFrom, dateTo, category, region, groupBy } = req.query;
    const rows = await pnlQuery({ dateFrom, dateTo, category, region, groupBy });

    const headers = ['Period','Revenue','COGS','Gross Profit','Gross Margin %',
                     'Operating Expenses','EBITDA','EBITDA Margin %','Net Income','Net Margin %'];

    const lines = rows.map(r => {
      const rev   = +r.revenue || 0;
      const cogs  = +r.cogs    || 0;
      const opex  = +r.operating_expenses || 0;
      const gp    = rev - cogs;
      const ebitda = gp - opex;
      const pct = (a,b) => b ? ((a/b)*100).toFixed(1)+'%' : '0.0%';
      return [
        r.date, rev.toFixed(2), cogs.toFixed(2), gp.toFixed(2), pct(gp,rev),
        opex.toFixed(2), ebitda.toFixed(2), pct(ebitda,rev), ebitda.toFixed(2), pct(ebitda,rev)
      ].join(',');
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="pnl_export.csv"');
    res.send([headers.join(','), ...lines].join('\n'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log('✅  PnL API running → http://localhost:3000');
  console.log('    Endpoints:');
  console.log('    GET /api/pnl');
  console.log('    GET /api/pnl/summary');
  console.log('    GET /api/pnl/categories');
  console.log('    GET /api/pnl/regions');
  console.log('    GET /api/gl');
  console.log('    GET /api/coa');
  console.log('    GET /api/export/csv');
});