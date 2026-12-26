import { AnalyticsService } from './analytics.service';
import { RevenueTimeFrame } from './dto/analytics.dto';

it('counts actual branch invoices and groups monthly revenue, including the employee branch fallback', async () => {
  const invoices = [
    { MaChiNhanh: '01', NgayLap: new Date(2026, 0, 15), TongTien: '900000' },
    { NhanVien: { MaChiNhanh: '01' }, NgayLap: new Date(2026, 1, 15), TongTien: '100000' },
  ];
  const service: AnalyticsService = Object.assign(Object.create(AnalyticsService.prototype), {
    hoaDonRepository: { find: jest.fn().mockResolvedValueOnce(invoices).mockResolvedValueOnce(invoices).mockResolvedValueOnce([]) },
    chiNhanhRepository: { find: async () => [{ MaChiNhanh: '01', TenChiNhanh: 'Test' }] },
  });

  const result = await service.getRevenueReport({ timeFrame: RevenueTimeFrame.MONTHLY });
  expect(result.revenueByBranch?.[0]).toMatchObject({
    transactionCount: 2, revenue: 1000000,
    monthly: [{ period: '2026-01', revenue: 900000 }, { period: '2026-02', revenue: 100000 }],
  });
});
