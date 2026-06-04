// src/app/components/pnl-chart/pnl-chart.component.ts
import {
  Component, Input, OnChanges, AfterViewInit,
  ElementRef, ViewChild, SimpleChanges, HostListener
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as d3 from 'd3';
import { PnLRecord } from '../../models/pnl.model';

@Component({
  selector: 'app-pnl-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-card">
      <div class="chart-header">
        <h3 class="chart-title">Revenue vs Expenses</h3>
        <div class="chart-legend">
          <span class="legend-item"><span class="dot" style="background:var(--blue)"></span>Revenue</span>
          <span class="legend-item"><span class="dot" style="background:var(--orange)"></span>COGS</span>
          <span class="legend-item"><span class="dot" style="background:var(--purple)"></span>Op. Expenses</span>
          <span class="legend-item"><span class="line-icon" style="background:var(--green)"></span>Net Income</span>
        </div>
      </div>
      <div class="chart-wrap" #chartContainer></div>
      <div class="tooltip" #tooltip></div>
    </div>
  `,
  styles: [`
    .chart-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.5rem;
      position: relative;
    }
    .chart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.5rem; }
    .chart-title { font-size: 1rem; font-weight: 600; color: var(--text); margin: 0; }
    .chart-legend { display: flex; gap: 1rem; flex-wrap: wrap; }
    .legend-item { display: flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; color: var(--text-muted); }
    .dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .line-icon { width: 16px; height: 2px; flex-shrink: 0; }
    .chart-wrap { width: 100%; min-height: 340px; }
    .tooltip {
      position: fixed;
      background: var(--tooltip-bg);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.75rem 1rem;
      font-size: 0.8rem;
      color: var(--text);
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.15s;
      z-index: 1000;
      min-width: 180px;
      box-shadow: 0 4px 20px var(--shadow);
    }
  `]
})
export class PnlChartComponent implements OnChanges, AfterViewInit {
  @Input() data: PnLRecord[] = [];
  @ViewChild('chartContainer') chartContainer!: ElementRef;
  @ViewChild('tooltip') tooltipEl!: ElementRef;

  private svg: any;
  private initialized = false;

  ngAfterViewInit() {
    this.initialized = true;
    this.renderChart();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (this.initialized && changes['data']) {
      this.renderChart();
    }
  }

  @HostListener('window:resize')
  onResize() { this.renderChart(); }

  private renderChart() {
    if (!this.initialized || !this.data?.length) return;

    const container = this.chartContainer.nativeElement as HTMLElement;
    container.innerHTML = '';

    const margin = { top: 10, right: 60, bottom: 40, left: 70 };
    const width  = container.clientWidth - margin.left - margin.right;
    const height = 320 - margin.top - margin.bottom;

    const parseDate = d3.timeParse('%Y-%m-%dT%H:%M:%S.%LZ') ||
                      d3.timeParse('%Y-%m-%d');

    const data = this.data.map(d => ({
      ...d,
      dateObj: new Date(d.date),
    })).sort((a, b) => +a.dateObj - +b.dateObj);

    // ── Scales ───────────────────────────────────────────────
    const x = d3.scaleBand()
      .domain(data.map(d => d.date))
      .range([0, width])
      .padding(0.25);

    const yMax = d3.max(data, d => Math.max(d.revenue, d.cogs + d.operatingExpenses)) ?? 0;
    const yMin = d3.min(data, d => Math.min(0, d.netIncome)) ?? 0;

    const y = d3.scaleLinear()
      .domain([yMin * 1.1, yMax * 1.1])
      .nice()
      .range([height, 0]);

    const yRight = d3.scaleLinear()
      .domain([yMin * 1.1, yMax * 1.1])
      .nice()
      .range([height, 0]);

    // ── SVG ──────────────────────────────────────────────────
    const svg = d3.select(container)
      .append('svg')
      .attr('width', '100%')
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // ── Grid lines ───────────────────────────────────────────
    svg.append('g')
      .attr('class', 'grid')
      .call(d3.axisLeft(y).ticks(6).tickSize(-width).tickFormat(() => ''))
      .call(g => {
        g.select('.domain').remove();
        g.selectAll('line')
          .attr('stroke', 'var(--border)')
          .attr('stroke-dasharray', '3,3')
          .attr('opacity', 0.6);
      });

    // ── Bars — Revenue ───────────────────────────────────────
    const barW = x.bandwidth() / 3;

    svg.selectAll('.bar-revenue')
      .data(data)
      .enter().append('rect')
      .attr('class', 'bar-revenue')
      .attr('x', d => x(d.date)!)
      .attr('y', d => y(d.revenue))
      .attr('width', barW)
      .attr('height', d => height - y(d.revenue))
      .attr('fill', 'var(--blue)')
      .attr('rx', 3)
      .style('cursor', 'pointer')
      .on('mousemove', (event, d) => this.showTooltip(event, d))
      .on('mouseleave', () => this.hideTooltip());

    // ── Bars — COGS ──────────────────────────────────────────
    svg.selectAll('.bar-cogs')
      .data(data)
      .enter().append('rect')
      .attr('class', 'bar-cogs')
      .attr('x', d => x(d.date)! + barW)
      .attr('y', d => y(d.cogs))
      .attr('width', barW)
      .attr('height', d => height - y(d.cogs))
      .attr('fill', 'var(--orange)')
      .attr('rx', 3)
      .style('cursor', 'pointer')
      .on('mousemove', (event, d) => this.showTooltip(event, d))
      .on('mouseleave', () => this.hideTooltip());

    // ── Bars — Operating Expenses ─────────────────────────────
    svg.selectAll('.bar-opex')
      .data(data)
      .enter().append('rect')
      .attr('class', 'bar-opex')
      .attr('x', d => x(d.date)! + barW * 2)
      .attr('y', d => y(d.operatingExpenses))
      .attr('width', barW)
      .attr('height', d => height - y(d.operatingExpenses))
      .attr('fill', 'var(--purple)')
      .attr('rx', 3)
      .style('cursor', 'pointer')
      .on('mousemove', (event, d) => this.showTooltip(event, d))
      .on('mouseleave', () => this.hideTooltip());

    // ── Line — Net Income ─────────────────────────────────────
    const lineGen = d3.line<any>()
      .x(d => x(d.date)! + x.bandwidth() / 2)
      .y(d => yRight(d.netIncome))
      .curve(d3.curveMonotoneX);

    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', 'var(--green)')
      .attr('stroke-width', 2.5)
      .attr('d', lineGen);

    svg.selectAll('.dot-net')
      .data(data)
      .enter().append('circle')
      .attr('class', 'dot-net')
      .attr('cx', d => x(d.date)! + x.bandwidth() / 2)
      .attr('cy', d => yRight(d.netIncome))
      .attr('r', 4)
      .attr('fill', 'var(--green)')
      .attr('stroke', 'var(--card-bg)')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mousemove', (event, d) => this.showTooltip(event, d))
      .on('mouseleave', () => this.hideTooltip());

    // ── Axes ─────────────────────────────────────────────────
    const tickCount = Math.floor(width / 80);
    const xAxis = d3.axisBottom(x)
      .tickValues(x.domain().filter((_, i) => i % Math.ceil(data.length / tickCount) === 0))
      .tickFormat(d => {
        const dt = new Date(d as string);
        return d3.timeFormat('%b %y')(dt);
      });

    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(xAxis)
      .call(g => {
        g.select('.domain').attr('stroke', 'var(--border)');
        g.selectAll('text').attr('fill', 'var(--text-muted)').attr('font-size', '11px');
        g.selectAll('line').attr('stroke', 'var(--border)');
      });

    svg.append('g')
      .call(d3.axisLeft(y).ticks(6).tickFormat(d => `$${d3.format(',.0f')(+d / 1000)}k`))
      .call(g => {
        g.select('.domain').attr('stroke', 'var(--border)');
        g.selectAll('text').attr('fill', 'var(--text-muted)').attr('font-size', '11px');
        g.selectAll('line').attr('stroke', 'var(--border)');
      });
  }

  private fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  private showTooltip(event: MouseEvent, d: any) {
    const el = this.tooltipEl.nativeElement as HTMLElement;
    el.style.opacity = '1';
    el.style.left = `${event.clientX + 14}px`;
    el.style.top  = `${event.clientY - 10}px`;
    el.innerHTML = `
      <div style="font-weight:600;margin-bottom:6px;color:var(--text)">${new Date(d.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</div>
      <div style="color:var(--blue)">Revenue: ${this.fmt.format(d.revenue)}</div>
      <div style="color:var(--orange)">COGS: ${this.fmt.format(d.cogs)}</div>
      <div style="color:var(--purple)">Op. Exp: ${this.fmt.format(d.operatingExpenses)}</div>
      <div style="color:var(--green)">Net Income: ${this.fmt.format(d.netIncome)}</div>
      <div style="color:var(--text-muted);margin-top:4px">Gross Margin: ${((d.grossProfit / d.revenue) * 100).toFixed(1)}%</div>
    `;
  }

  private hideTooltip() {
    (this.tooltipEl.nativeElement as HTMLElement).style.opacity = '0';
  }
}
