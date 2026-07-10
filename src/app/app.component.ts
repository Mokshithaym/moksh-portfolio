import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { RevealDirective } from './reveal.directive';

interface Kpi {
  label: string;
  target: number;
  suffix: string;
  path: string;
  displayValue: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RevealDirective],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('kpiGrid') kpiGrid?: ElementRef<HTMLElement>;

  // Tracks which scroll-reveal sections have already fired, keyed by id
  visible: Record<string, boolean> = {};

  kpiVisible = false;
  private kpiObserver?: IntersectionObserver;
  private countedOnce = false;

  kpis: Kpi[] = [
    { label: 'Reporting time cut', target: 40, suffix: '%', path: 'M0,24 L15,20 L30,22 L45,14 L60,16 L75,6 L100,4', displayValue: 0 },
    { label: 'Rows standardized', target: 100, suffix: 'K+', path: 'M0,22 L20,20 L40,16 L60,18 L80,8 L100,10', displayValue: 0 },
    { label: 'Departments served', target: 4, suffix: '', path: 'M0,20 L25,18 L50,10 L75,14 L100,6', displayValue: 0 },
    { label: 'Core KPIs defined', target: 6, suffix: '', path: 'M0,18 L20,20 L40,12 L60,14 L80,6 L100,8', displayValue: 0 }
  ];

  ngAfterViewInit(): void {
    if (!this.kpiGrid) { return; }

    this.kpiObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !this.countedOnce) {
            this.countedOnce = true;
            this.kpiVisible = true;
            this.kpis.forEach((kpi) => this.animateCount(kpi));
            this.kpiObserver?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    this.kpiObserver.observe(this.kpiGrid.nativeElement);
  }

  ngOnDestroy(): void {
    this.kpiObserver?.disconnect();
  }

  private animateCount(kpi: Kpi): void {
    const duration = 1400;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      kpi.displayValue = Math.round(kpi.target * eased);
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  }
}
