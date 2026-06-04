// src/app/app.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { combineLatest, forkJoin } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';

import { PnLService }          from './services/pnl.service';
import { FilterState, PnLRecord, PnLSummary } from './models/pnl.model';
import { KpiCardsComponent }   from './components/kpi-cards/kpi-cards.component';
import { PnlChartComponent }   from './components/pnl-chart/pnl-chart.component';
import { MarginChartComponent } from './components/pnl-chart/margin-chart.component';
import { PnlTableComponent }   from './components/pnl-table/pnl-table.component';
import { FiltersComponent }    from './components/filters/filters.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, HttpClientModule,
    KpiCardsComponent, PnlChartComponent, MarginChartComponent,
    PnlTableComponent, FiltersComponent,
  ],
  template: `
    <div class="dashboard">

      <!-- Header -->
      <header class="dash-header">
        <div class="logo">
          <span class="logo-icon">◈</span>
          <span class="logo-text">PnL Dashboard</span>
        </div>
        <div class="header-meta">
          <span class="last-updated" *ngIf="lastUpdated">Updated {{ lastUpdated | date:'medium' }}</span>
          <button class="btn-refresh" (click)="loadData()" [disabled]="loading">
            <span [class.spinning]="loading">↻</span> Refresh
          </button>
        </div>
      </header>

      <main class="dash-main">
        <!-- Filters -->
        <app-filters
          [categories]="categories"
          [regions]="regions"
          [initialFilters]="defaultFilters"
          (filtersChange)="onFilterChange($event)">
        </app-filters>

        <!-- Error -->
        <div class="error-banner" *ngIf="error">
          ⚠️ {{ error }}
        </div>

        <!-- Loading -->
        <div class="loading-overlay" *ngIf="loading">
          <div class="spinner"></div>
          <span>Loading P&L data…</span>
        </div>

        <!-- KPIs -->
        <app-kpi-cards [summary]="summary"></app-kpi-cards>

        <!-- Charts row -->
        <div class="charts-row">
          <div class="chart-col chart-col--wide">
            <app-pnl-chart [data]="records"></app-pnl-chart>
          </div>
          <div class="chart-col chart-col--narrow">
            <app-margin-chart [data]="records"></app-margin-chart>
          </div>
        </div>

        <!-- Table -->
        <app-pnl-table [data]="records"></app-pnl-table>
      </main>
    </div>
  `,
  styles: [`
    /* ── Global tokens ──────────────────────── */
    :host {
      --bg:          #0f1117;
      --card-bg:     #181c26;
      --border:      #252a38;
      --hover:       #1e2332;
      --text:        #e8eaf0;
      --text-muted:  #5a6080;
      --accent:      #4f7cff;
      --blue:        #4f7cff;
      --green:       #36c48b;
      --red:         #f06060;
      --orange:      #f09030;
      --purple:      #9b72f0;
      --shadow:      rgba(0,0,0,0.4);
      --tooltip-bg:  #1e2332;
      display: block; min-height: 100vh; background: var(--bg);
    }

    /* ── Layout ─────────────────────────────── */
    .dashboard { min-height: 100vh; font-family: 'IBM Plex Sans', 'Segoe UI', sans-serif; }

    .dash-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1rem 2rem;
      background: var(--card-bg);
      border-bottom: 1px solid var(--border);
      position: sticky; top: 0; z-index: 100;
    }

    .logo { display: flex; align-items: center; gap: 0.6rem; }
    .logo-icon { font-size: 1.4rem; color: var(--accent); }
    .logo-text { font-size: 1.1rem; font-weight: 700; color: var(--text); letter-spacing: -0.01em; }

    .header-meta { display: flex; align-items: center; gap: 1rem; }
    .last-updated { font-size: 0.75rem; color: var(--text-muted); }

    .btn-refresh {
      background: var(--accent); color: #fff; border: none; border-radius: 8px;
      padding: 7px 14px; cursor: pointer; font-size: 0.8rem; font-weight: 600;
      display: flex; align-items: center; gap: 6px; transition: opacity 0.15s;
    }
    .btn-refresh:disabled { opacity: 0.6; cursor: not-allowed; }
    .spinning { display: inline-block; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .dash-main { padding: 1.5rem 2rem; max-width: 1600px; margin: 0 auto; }

    .charts-row {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 1.25rem;
      margin-bottom: 1.25rem;
    }
    @media (max-width: 1024px) {
      .charts-row { grid-template-columns: 1fr; }
      .dash-main  { padding: 1rem; }
    }

    /* ── Utilities ──────────────────────────── */
    .error-banner {
      background: rgba(240,96,96,0.12); border: 1px solid var(--red);
      border-radius: 8px; padding: 0.75rem 1rem; color: var(--red);
      margin-bottom: 1.25rem; font-size: 0.875rem;
    }
    .loading-overlay {
      display: flex; align-items: center; gap: 0.75rem;
      color: var(--text-muted); padding: 1rem 0; margin-bottom: 1rem;
    }
    .spinner {
      width: 18px; height: 18px; border: 2px solid var(--border);
      border-top-color: var(--accent); border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
  `]
})
export class AppComponent implements OnInit {
  records: PnLRecord[]  = [];
  summary: PnLSummary | null = null;
  categories: string[]  = [];
  regions: string[]     = [];
  loading = false;
  error: string | null  = null;
  lastUpdated: Date | null = null;

  defaultFilters: FilterState = {
    dateFrom: new Date(new Date().getFullYear(), 0, 1).toISOString().slice(0, 10), // Jan 1 current year
    dateTo:   new Date().toISOString().slice(0, 10),
    category: '',
    region:   '',
    groupBy:  'month',
  };

  private currentFilters = { ...this.defaultFilters };

  constructor(private pnlService: PnLService) {}

  ngOnInit() {
    // Load dropdown options once
    forkJoin({
      categories: this.pnlService.getCategories(),
      regions:    this.pnlService.getRegions(),
    }).subscribe({
      next: ({ categories, regions }) => {
        this.categories = categories;
        this.regions    = regions;
      },
      error: err => console.warn('Could not load filter options', err),
    });

    this.loadData();
  }

  onFilterChange(filters: FilterState) {
    this.currentFilters = filters;
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.error   = null;

    forkJoin({
      records: this.pnlService.getPnLData(this.currentFilters),
      summary: this.pnlService.getPnLSummary(this.currentFilters),
    }).subscribe({
      next: ({ records, summary }) => {
        this.records     = records;
        this.summary     = summary;
        this.loading     = false;
        this.lastUpdated = new Date();
      },
      error: err => {
        this.error   = `Failed to load data: ${err.message}`;
        this.loading = false;
      },
    });
  }
}
