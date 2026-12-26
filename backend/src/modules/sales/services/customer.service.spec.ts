import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { HoaDon } from '../../../entities/hoa-don.entity';
import { KhachHangThanhVien } from '../../../entities/khach-hang-thanh-vien.entity';
import { CustomerService } from './customer.service';

describe('Customer reports', () => {
  const query = {
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    addGroupBy: jest.fn().mockReturnThis(),
    getRawMany: jest.fn(),
  };
  let service: CustomerService;

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.useFakeTimers().setSystemTime(new Date('2026-03-15T12:00:00Z'));
    const module = await Test.createTestingModule({
      providers: [
        CustomerService,
        {
          provide: getRepositoryToken(HoaDon),
          useValue: { createQueryBuilder: () => query },
        },
        {
          provide: getRepositoryToken(KhachHangThanhVien),
          useValue: {
            find: jest
              .fn()
              .mockResolvedValue(
                [1, 2, 3].map((MaKhachHang) => ({ MaKhachHang })),
              ),
          },
        },
      ],
    })
      .useMocker(() => ({}))
      .compile();
    service = module.get(CustomerService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('uses one invoice query for all members, including those with no purchases', async () => {
    query.getRawMany.mockResolvedValueOnce([
      { customerId: 1, lastPurchase: new Date('2026-03-10T12:00:00Z') },
      { customerId: 2, lastPurchase: new Date('2026-01-01T12:00:00Z') },
    ]);
    const result = await service.getInactiveCustomers(30);
    expect(result.map((row) => row.MaKhachHang)).toEqual([2, 3]);
    expect(query.getRawMany).toHaveBeenCalledTimes(1);
  });

  it('includes the final day and fills empty months across a year boundary', async () => {
    query.getRawMany.mockResolvedValueOnce([
      { invoiceMonth: 12, invoiceYear: 2025, amount: 50000, transactions: 2 },
      { invoiceMonth: 3, invoiceYear: 2026, amount: 75000, transactions: 3 },
    ]);
    const result = await service.getSpendingTrends(4);
    expect(query.where).toHaveBeenCalledWith(
      'invoice.NgayLap >= :start AND invoice.NgayLap < :end',
      {
        start: new Date('2025-12-01'),
        end: new Date('2026-04-01'),
      },
    );
    expect(result.map((row) => row.totalSpending)).toEqual([
      50000, 0, 0, 75000,
    ]);
    expect(result[3]).toEqual({
      month: '3/2026',
      totalSpending: 75000,
      transactionCount: 3,
    });
  });
});
