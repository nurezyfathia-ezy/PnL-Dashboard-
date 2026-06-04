// src/app/components/kpi-cards/kpi-cards.component.ts
import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule, CurrencyPipe, PercentPipe } from '@angular/common';
import { PnLSummary } from '../../models/pnl.model';

@Component({
  selector: 'app-kpi-cards',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="kpi-grid">
      <div class="kpi-card" *ngFor="let kpi of kpis" [class]="'kpi-card--' + kpi.trend">
        <div class="kpi-label">{{ kpi.label }}</div>
        <div class="kpi-value">
          <span *ngIf="kpi.format === 'currency'">{{ kpi.value | currency:'USD':'symbol':'1.0-0' }}</span>
          <span *ngIf="kpi.format === 'percentage'">{{ kpi.value | number:'1.1-1' }}%</span>
          <span *ngIf="kpi.format === 'number'">{{ kpi.value | number:'1.0-0' }}</span>
        </div>
        <div class="kpi-trend" [class.positive]="kpi.trend === 'up'" [class.negative]="kpi.trend === 'down'">
          <span class="trend-icon">{{ kpi.trend === 'up' ? '▲' : kpi.trend === 'down' ? '▼' : '—' }}</span>
          <span class="trend-label">{{ kpi.changeLabel }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }
    .kpi-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.5rem;
      position: relative;
      overflow: hidden;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .kpi-card:hover { transform: translateY(-2px); box-shadow: 0 8px 32px var(--shadow); }
    .kpi-card::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 3px;
      background: var(--accent);
    }
    .kpi-card--up::before   { background: var(--green); }
    .kpi-card--down::before { background: var(--red); }
    .kpi-label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: 0.5rem; }
    .kpi-value { font-size: 1.75rem; font-weight: 700; color: var(--text); font-variant-numeric: tabular-nums; }
    .kpi-trend { margin-top: 0.5rem; font-size: 0.8rem; display: flex; align-items: center; gap: 0.3rem; }
    .positive { color: var(--green); }
    .negative { color: var(--red); }
  `]
})
export class KpiCardsComponent implements OnChanges {
  @Input() summary: PnLSummary | null = null;

  kpis: any[] = [];

  ngOnChanges() {
    if (!this.summary) return;
    const s = this.summary;
    this.kpis = [
      {
        label: 'Total Revenue',
        value: s.totalRevenue,
        format: 'currency',
        trend: s.revenueGrowth >= 0 ? 'up' : 'down',
        changeLabel: `${s.revenueGrowth >= 0 ? '+' : ''}${s.revenueGrowth.toFixed(1)}% YoY`,
      },
      {
        label: 'Gross Profit Margin',
        value: s.grossProfitMargin,
        format: 'percentage',
        trend: s.grossProfitMargin > 40 ? 'up' : 'down',
        changeLabel: s.grossProfitMargin > 40 ? 'Healthy' : 'Below target',
      },
      {
        label: 'EBITDA Margin',
        value: s.ebitdaMargin,
        format: 'percentage',
        trend: s.ebitdaMargin > 20 ? 'up' : 'down',
        changeLabel: s.ebitdaMargin > 20 ? 'On track' : 'Needs attention',
      },
      {
        label: 'Net Margin',
        value: s.netMargin,
        format: 'percentage',
        trend: s.netMargin > 10 ? 'up' : 'down',
        changeLabel: s.netMargin > 10 ? 'Strong' : 'Monitor',
      },
    ];
  }
}
