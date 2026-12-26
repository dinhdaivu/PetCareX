import { CustomerPortalService } from './customer-portal.service';

function queryBuilder(rows: unknown[]) {
    return {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(rows),
    };
}

it('shows only busy times for appointments on the customer-facing schedule', async () => {
    const calendar = queryBuilder([{
        MaLichHen: 1, NgayHen: '2026-06-15', GioHen: '09:00', GioKetThuc: '09:20',
        GhiChu: 'Private', KhachHang: { HoTen: 'Customer' }, ThuCung: { TenThuCung: 'Pet' },
    }]);
    const service: CustomerPortalService = Object.assign(Object.create(CustomerPortalService.prototype), {
        appointmentRepo: { createQueryBuilder: () => calendar },
        scheduleRepo: { createQueryBuilder: () => queryBuilder([]) },
        doctorRepo: { findOne: async () => ({}) },
    });

    const schedule = await service.getDoctorSchedule('NV01', '2026-06-15');
    expect(schedule).toEqual([{
        type: 'appointment', ngayLamViec: '2026-06-15', gioBatDau: '09:00', gioKetThuc: '09:20',
    }]);
    expect(calendar.andWhere).toHaveBeenCalledWith(expect.stringContaining('TrangThai'), { cancelled: 'Đã hủy' });
});
