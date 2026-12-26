import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppointmentService } from './appointment.service';

describe('Appointment calendar', () => {
  const query = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    getMany: jest.fn().mockResolvedValue([]),
  };
  let service: AppointmentService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [AppointmentService],
    })
      .useMocker(() => ({ createQueryBuilder: () => query }))
      .compile();
    service = module.get(AppointmentService);
  });

  it.each([
    ['2026-03', '2026-03-31'],
    ['2024-02', '2024-02-29'],
    ['2026-12', '2026-12-31'],
  ])('includes the entire month of %s', async (month, end) => {
    await service.getAppointments({ month });
    expect(query.andWhere).toHaveBeenCalledWith(
      'a.NgayHen BETWEEN :start AND :end',
      { start: month + '-01', end },
    );
  });

  it('rejects invalid months instead of rolling over to another year', async () => {
    await expect(service.getAppointments({ month: '2026-13' })).rejects.toThrow(
      BadRequestException,
    );
    expect(query.getMany).not.toHaveBeenCalled();
  });
});
