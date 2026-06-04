// src/app/components/filters/filters.component.ts
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FilterState } from '../../models/pnl.model';

@Component({
  selector: 'app-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filters-bar">
      <div class="filter-group">
        <label>From</label>
        <input type="date" [(ngModel)]="local.dateFrom" (change)="emit()" />
      </div>
      <div class="filter-group">
        <label>To</label>
        <input type="date" [(ngModel)]="local.dateTo" (change)="emit()" />
      </div>
      <div class="filter-group">
        <label>Category</label>
        <select [(ngModel)]="local.category" (change)="emit()">
          <option value="">All</option>
          <option *ngFor="let c of categories" [value]="c">{{ c }}</option>
        </select>
      </div>
      <div class="filter-group">
        <label>Region</label>
        <select [(ngModel)]="local.region" (change)="emit()">
          <option value="">All</option>
          <option *ngFor="let r of regions" [value]="r">{{ r }}</option>
        </select>
      </div>
      <div class="filter-group">
        <label>Group by</label>
        <select [(ngModel)]="local.groupBy" (change)="emit()">
          <option value="day">Day</option>
          <option value="week">Week</option>
          <option value="month">Month</option>
          <option value="quarter">Quarter</option>
        </select>
      </div>
      <button class="btn-reset" (click)="reset()">Reset</button>
    </div>
  `,
  styles: [`
    .filters-bar {
      display: flex; gap: 1rem; flex-wrap: wrap; align-items: flex-end;
      background: var(--card-bg); border: 1px solid var(--border);
      border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 1.5rem;
    }
    .filter-group { display: flex; flex-direction: column; gap: 4px; }
    label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.07em; color: var(--text-muted); font-weight: 600; }
    input, select {
      background: var(--bg); border: 1px solid var(--border); border-radius: 6px;
      color: var(--text); padding: 6px 10px; font-size: 0.85rem;
      outline: none; min-width: 130px;
    }
    input:focus, select:focus { border-color: var(--accent); }
    .btn-reset {
      background: transparent; border: 1px solid var(--border);
      color: var(--text-muted); border-radius: 6px; padding: 6px 14px;
      cursor: pointer; font-size: 0.8rem; align-self: flex-end;
      transition: all 0.15s;
    }
    .btn-reset:hover { border-color: var(--accent); color: var(--accent); }
  `]
})
export class FiltersComponent implements OnInit {
  @Input() categories: string[] = [];
  @Input() regions: string[]    = [];
  @Input() initialFilters!: FilterState;
  @Output() filtersChange = new EventEmitter<FilterState>();

  local!: FilterState;

  ngOnInit() {
    this.local = { ...this.initialFilters };
  }

  emit() {
    this.filtersChange.emit({ ...this.local });
  }

  reset() {
    this.local = { ...this.initialFilters };
    this.emit();
  }
}
