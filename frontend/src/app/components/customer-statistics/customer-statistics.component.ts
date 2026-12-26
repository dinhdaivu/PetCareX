import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerStatisticsService } from '../../services/customer-statistics.service';
import { finalize, forkJoin } from 'rxjs';
import { CustomerStatistics, InactiveCustomer, SpendingTrend } from '../../models/customer.model';

@Component({
  selector: 'app-customer-statistics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './customer-statistics.component.html',
  styleUrls: ['./customer-statistics.component.css']
})
export class CustomerStatisticsComponent implements OnInit {
  statistics?: CustomerStatistics;
  inactiveCustomers: InactiveCustomer[] = [];
  trends: SpendingTrend[] = [];
  tierItems: { tier: string; count: number }[] = [];
  loading = false;
  error = '';

  constructor(private statsService: CustomerStatisticsService) {}

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics(): void {
    this.loading = true;
    this.error = '';
    forkJoin({
      stats: this.statsService.getStatistics(),
      inactive: this.statsService.getInactiveCustomers(30),
      trends: this.statsService.getSpendingTrends(6),
    }).pipe(finalize(() => this.loading = false)).subscribe({
      next: ({ stats, inactive, trends }) => {
        this.statistics = stats;
        this.inactiveCustomers = inactive;
        this.trends = trends;
        const names: Record<string, string> = {
          'co-ban': 'Cơ bản', 'than-thiet': 'Thân thiết', vip: 'VIP',
        };
        this.tierItems = Object.entries(stats.tierDistribution).map(([key, count]) => ({
          tier: names[key] ?? key, count,
        }));
      },
      error: () => {
        this.error = 'Không thể tải thống kê. Vui lòng thử lại.';
      }
    });
  }

  exportData(): void {
    this.statsService.exportCustomersToCSV().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `customers_${new Date().getTime()}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        this.error = 'Không thể xuất dữ liệu. Vui lòng thử lại.';
        console.error('Error exporting data:', err);
      }
    });
  }
}
