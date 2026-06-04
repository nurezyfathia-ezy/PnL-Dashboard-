// src/app/components/pnl-chart/margin-chart.component.ts
import {
  Component, Input, OnChanges, AfterViewInit,
  ElementRef, ViewChild, HostListener
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as d3 from 'd3';
import { PnLRecord } from '../../models/pnl.model';

@Component({
  selector: 'app-margin-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-card">
      <div class="chart-header">
        <h3 class="chart-title">Margin Trends (%)</h3>
        <div class="chart-legend">
          <span class="legend-item"><span class="line-icon" style="background:var(--blue)"></span>Gross Margin</span>
          <span class="legend-item"><span class="line-icon" style="background:var(--green)"></span>EBITDA Margin</span>
          <span class="legend-item"><span class="line-icon" style="background:var(--purple)"></span>Net Margin</span>
        </div>
      </div>
      <div class="chart-wrap" #chartContainer></div>
    </div>
  `,
  styles: [`
    .chart-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; }
    .chart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.5rem; }
    .chart-title { font-size: 1rem; font-weight: 600; color: var(--text); margin: 0; }
    .chart-legend { display: flex; gap: 1rem; flex-wrap: wrap; }
    .legend-item { display: flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; color: var(--text-muted); }
    .line-icon { width: 16px; height: 2px; flex-shrink: 0; }
    .chart-wrap { width: 100%; min-height: 240px; }
  `]
})
export class MarginChartComponent implements OnChanges, AfterViewInit {
  @Input() data: PnLRecord[] = [];
  @ViewChild('chartContainer') chartContainer!: ElementRef;
  private initialized = false;

  ngAfterViewInit() { this.initialized = true; this.renderChart(); }
  ngOnChanges() { if (this.initialized) this.renderChart(); }
  @HostListener('window:resize') onResize() { this.renderChart(); }

  private renderChart() {
    if (!this.initialized || !this.data?.length) return;
    const container = this.chartContainer.nativeElement as HTMLElement;
    container.innerHTML = '';

    const margin = { top: 10, right: 20, bottom: 35, left: 50 };
    const width  = container.clientWidth - margin.left - margin.right;
    const height = 220 - margin.top - margin.bottom;

    const data = this.data.map(d => ({
      date: new Date(d.date),
      grossMargin:  d.revenue ? (d.grossProfit / d.revenue) * 100 : 0,
      ebitdaMargin: d.revenue ? (d.ebitda / d.revenue) * 100 : 0,
      netMargin:    d.revenue ? (d.netIncome / d.revenue) * 100 : 0,
    })).sort((a, b) => +a.date - +b.date);

    const x = d3.scaleTime()
      .domain(d3.extent(data, d => d.date) as [Date, Date])
      .range([0, width]);

    const allVals = data.flatMap(d => [d.grossMargin, d.ebitdaMargin, d.netMargin]);
    const y = d3.scaleLinear()
      .domain([Math.min(0, d3.min(allVals)! * 1.1), d3.max(allVals)! * 1.1])
      .nice()
      .range([height, 0]);

    const svg = d3.select(container)
      .append('svg')
      .attr('width', '100%')
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // zero line
    svg.append('line')
      .attr('x1', 0).attr('x2', width)
      .attr('y1', y(0)).attr('y2', y(0))
      .attr('stroke', 'var(--border)')
      .attr('stroke-dasharray', '4,2');

    // Grid
    svg.append('g').call(
      d3.axisLeft(y).ticks(5).tickSize(-width).tickFormat(() => '')
    ).call(g => {
      g.select('.domain').remove();
      g.selectAll('line').attr('stroke', 'var(--border)').attr('opacity', 0.4);
    });

    // Area + line helpers
    const renderSeries = (key: 'grossMargin' | 'ebitdaMargin' | 'netMargin', color: string) => {
      const area = d3.area<any>()
        .x(d => x(d.date)).y0(y(0)).y1(d => y(d[key]))
        .curve(d3.curveMonotoneX);
      const line = d3.line<any>()
        .x(d => x(d.date)).y(d => y(d[key]))
        .curve(d3.curveMonotoneX);

      svg.append('path').datum(data).attr('fill', color).attr('opacity', 0.08).attr('d', area);
      svg.append('path').datum(data).attr('fill', 'none')
        .attr('stroke', color).attr('stroke-width', 2).attr('d', line);
    };

    renderSeries('grossMargin',  'var(--blue)');
    renderSeries('ebitdaMargin', 'var(--green)');
    renderSeries('netMargin',    'var(--purple)');

    // Axes
    svg.append('g').attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat(d => d3.timeFormat('%b %y')(d as Date)))
      .call(g => {
        g.select('.domain').attr('stroke', 'var(--border)');
        g.selectAll('text').attr('fill', 'var(--text-muted)').attr('font-size', '11px');
        g.selectAll('line').attr('stroke', 'var(--border)');
      });

    svg.append('g')
      .call(d3.axisLeft(y).ticks(5).tickFormat(d => `${d}%`))
      .call(g => {
        g.select('.domain').attr('stroke', 'var(--border)');
        g.selectAll('text').attr('fill', 'var(--text-muted)').attr('font-size', '11px');
        g.selectAll('line').attr('stroke', 'var(--border)');
      });
  }
}
