// src/app/components/pnl-table/pnl-table.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule, CurrencyPipe, PercentPipe, DecimalPipe } from '@angular/common';
import { PnLRecord } from '../../models/pnl.model';

@Component({
  selector: 'app-pnl-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="table-card">
      <div class="table-header">
        <h3 class="table-title">Detailed P&L</h3>
        <span class="row-count">{{ data.length }} periods</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Period</th>
              <th class="num">Revenue</th>
              <th class="num">COGS</th>
              <th class="num">Gross Profit</th>
              <th class="num">Gross %</th>
              <th class="num">Op. Expenses</th>
              <th class="num">EBITDA</th>
              <th class="num">EBITDA %</th>
              <th class="num">Net Income</th>
              <th class="num">Net %</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let row of data" [class.negative]="row.netIncome < 0">
              <td class="period">{{ row.date | date:'MMM yyyy' }}</td>
              <td class="num">{{ row.revenue | currency:'USD':'symbol':'1.0-0' }}</td>
              <td class="num">{{ row.cogs | currency:'USD':'symbol':'1.0-0' }}</td>
              <td class="num">{{ row.grossProfit | currency:'USD':'symbol':'1.0-0' }}</td>
              <td class="num pct" [class.good]="pct(row.grossProfit, row.revenue) > 40">
                {{ pct(row.grossProfit, row.revenue) | number:'1.1-1' }}%
              </td>
              <td class="num">{{ row.operatingExpenses | currency:'USD':'symbol':'1.0-0' }}</td>
              <td class="num">{{ row.ebitda | currency:'USD':'symbol':'1.0-0' }}</td>
              <td class="num pct" [class.good]="pct(row.ebitda, row.revenue) > 20">
                {{ pct(row.ebitda, row.revenue) | number:'1.1-1' }}%
              </td>
              <td class="num" [class.pos]="row.netIncome >= 0" [class.neg]="row.netIncome < 0">
                {{ row.netIncome | currency:'USD':'symbol':'1.0-0' }}
              </td>
              <td class="num pct" [class.good]="pct(row.netIncome, row.revenue) > 10" [class.neg]="row.netIncome < 0">
                {{ pct(row.netIncome, row.revenue) | number:'1.1-1' }}%
              </td>
            </tr>
          </tbody>
          <tfoot *ngIf="data.length">
            <tr>
              <td>Total</td>
              <td class="num">{{ sum('revenue') | currency:'USD':'symbol':'1.0-0' }}</td>
              <td class="num">{{ sum('cogs') | currency:'USD':'symbol':'1.0-0' }}</td>
              <td class="num">{{ sum('grossProfit') | currency:'USD':'symbol':'1.0-0' }}</td>
              <td class="num pct">{{ pct(sum('grossProfit'), sum('revenue')) | number:'1.1-1' }}%</td>
              <td class="num">{{ sum('operatingExpenses') | currency:'USD':'symbol':'1.0-0' }}</td>
              <td class="num">{{ sum('ebitda') | currency:'USD':'symbol':'1.0-0' }}</td>
              <td class="num pct">{{ pct(sum('ebitda'), sum('revenue')) | number:'1.1-1' }}%</td>
              <td class="num" [class.pos]="sum('netIncome') >= 0" [class.neg]="sum('netIncome') < 0">
                {{ sum('netIncome') | currency:'USD':'symbol':'1.0-0' }}
              </td>
              <td class="num pct">{{ pct(sum('netIncome'), sum('revenue')) | number:'1.1-1' }}%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .table-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; }
    .table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
    .table-title { font-size: 1rem; font-weight: 600; color: var(--text); margin: 0; }
    .row-count { font-size: 0.75rem; color: var(--text-muted); background: var(--bg); padding: 2px 8px; border-radius: 12px; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
    th {
      text-align: left; padding: 8px 10px; color: var(--text-muted);
      font-weight: 600; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.05em;
      border-bottom: 1px solid var(--border); white-space: nowrap;
    }
    td { padding: 9px 10px; border-bottom: 1px solid var(--border); color: var(--text); white-space: nowrap; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .period { color: var(--text-muted); font-weight: 500; }
    tbody tr:hover td { background: var(--hover); }
    tfoot td { font-weight: 700; color: var(--text); border-top: 2px solid var(--border); border-bottom: none; }
    .good { color: var(--green); }
    .pos  { color: var(--green); }
    .neg  { color: var(--red); }
  `]
})
export class PnlTableComponent {
  @Input() data: PnLRecord[] = [];

  pct(a: number, b: number): number {
    return b ? (a / b) * 100 : 0;
  }

  sum(key: keyof PnLRecord): number {
    return this.data.reduce((acc, d) => acc + Number(d[key] ?? 0), 0);
  }
}
