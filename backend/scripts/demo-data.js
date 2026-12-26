const branches = [
  {
    MaChiNhanh: '001',
    TenChiNhanh: 'Chi Nhánh Chính - TP.HCM',
    DiaChi: '123 Đường Nguyễn Hữu Cảnh, Quận 1, TP.HCM',
    SDT: '0933333333',
    ThoiGianMoCua: '08:00:00',
    ThoiGianDongCua: '18:00:00'
  },
  {
    MaChiNhanh: '002',
    TenChiNhanh: 'Chi Nhánh Sài Gòn',
    DiaChi: '456 Đường Lê Lợi, Quận 1, TP.HCM',
    SDT: '0934444444',
    ThoiGianMoCua: '08:00:00',
    ThoiGianDongCua: '18:00:00'
  },
  {
    MaChiNhanh: '003',
    TenChiNhanh: 'Chi Nhánh Bình Dương',
    DiaChi: '789 Đường Độc Lập, TP.Thủ Dầu Một, Bình Dương',
    SDT: '0935555555',
    ThoiGianMoCua: '08:00:00',
    ThoiGianDongCua: '18:00:00'
  },
  {
    MaChiNhanh: '004',
    TenChiNhanh: 'Chi Nhánh Đà Nẵng',
    DiaChi: '321 Đường Bạch Đằng, Quận Hải Châu, Đà Nẵng',
    SDT: '0936666666',
    ThoiGianMoCua: '08:00:00',
    ThoiGianDongCua: '18:00:00'
  },
  {
    MaChiNhanh: '005',
    TenChiNhanh: 'Chi Nhánh Hà Nội',
    DiaChi: '654 Đường Trần Hưng Đạo, Quận Hoàn Kiếm, Hà Nội',
    SDT: '0937777777',
    ThoiGianMoCua: '08:00:00',
    ThoiGianDongCua: '18:00:00'
  }
];

const employeeTypes = [
  { LoaiNhanVien: 'Bác sĩ', Luong: 25000000 },
  { LoaiNhanVien: 'Y tá', Luong: 12000000 },
  { LoaiNhanVien: 'Lễ tân', Luong: 8000000 },
  { LoaiNhanVien: 'Quản lý', Luong: 30000000 },
  { LoaiNhanVien: 'Kỹ thuật viên', Luong: 15000000 },
];

const employees = [
  { MaNhanVien: 'NV001', HoTen: 'Nguyễn Văn An', NgaySinh: '1985-03-15', SDT: '0901234567', MaChiNhanh: '001', LoaiNhanVien: 'Bác sĩ' },
  { MaNhanVien: 'NV002', HoTen: 'Trần Thị Bình', NgaySinh: '1990-07-22', SDT: '0902345678', MaChiNhanh: '001', LoaiNhanVien: 'Bác sĩ' },
  { MaNhanVien: 'NV003', HoTen: 'Lê Văn Cường', NgaySinh: '1988-11-10', SDT: '0903456789', MaChiNhanh: '002', LoaiNhanVien: 'Bác sĩ' },
  { MaNhanVien: 'NV004', HoTen: 'Phạm Thị Dung', NgaySinh: '1992-05-08', SDT: '0904567890', MaChiNhanh: '002', LoaiNhanVien: 'Y tá' },
  { MaNhanVien: 'NV005', HoTen: 'Hoàng Văn Em', NgaySinh: '1987-09-25', SDT: '0905678901', MaChiNhanh: '003', LoaiNhanVien: 'Bác sĩ' },
  { MaNhanVien: 'NV006', HoTen: 'Võ Thị Phương', NgaySinh: '1995-01-12', SDT: '0906789012', MaChiNhanh: '003', LoaiNhanVien: 'Lễ tân' },
  { MaNhanVien: 'NV007', HoTen: 'Đặng Văn Giang', NgaySinh: '1983-06-30', SDT: '0907890123', MaChiNhanh: '004', LoaiNhanVien: 'Bác sĩ' },
  { MaNhanVien: 'NV008', HoTen: 'Bùi Thị Hương', NgaySinh: '1991-12-05', SDT: '0908901234', MaChiNhanh: '004', LoaiNhanVien: 'Y tá' },
  { MaNhanVien: 'NV009', HoTen: 'Ngô Văn Inh', NgaySinh: '1986-04-18', SDT: '0909012345', MaChiNhanh: '005', LoaiNhanVien: 'Bác sĩ' },
  { MaNhanVien: 'NV010', HoTen: 'Lý Thị Kim', NgaySinh: '1993-08-28', SDT: '0910123456', MaChiNhanh: '005', LoaiNhanVien: 'Quản lý' },
];

const products = [
  // Thuốc (Medicines)
  { MaSanPham: '00001', TenSanPham: 'Amoxicillin 250mg', GiaTienSanPham: 15000, LoaiSanPham: 'Thuốc', HinhAnh: 'https://images.pexels.com/photos/3808517/pexels-photo-3808517.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00002', TenSanPham: 'Erythromycin 500mg', GiaTienSanPham: 25000, LoaiSanPham: 'Thuốc', HinhAnh: 'https://images.pexels.com/photos/3808517/pexels-photo-3808517.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00003', TenSanPham: 'Vitamin B Complex', GiaTienSanPham: 35000, LoaiSanPham: 'Thuốc', HinhAnh: 'https://images.pexels.com/photos/3873854/pexels-photo-3873854.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00004', TenSanPham: 'Ibuprofen 400mg', GiaTienSanPham: 12000, LoaiSanPham: 'Thuốc', HinhAnh: 'https://images.pexels.com/photos/5632399/pexels-photo-5632399.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00005', TenSanPham: 'Paracetamol 500mg', GiaTienSanPham: 8000, LoaiSanPham: 'Thuốc', HinhAnh: 'https://images.pexels.com/photos/3873854/pexels-photo-3873854.jpeg?auto=compress&cs=tinysrgb&w=400' },

  // Thức ăn (Food)
  { MaSanPham: '00006', TenSanPham: 'Thức ăn cho chó Premium', GiaTienSanPham: 150000, LoaiSanPham: 'Thức ăn', HinhAnh: 'https://images.pexels.com/photos/3621644/pexels-photo-3621644.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00007', TenSanPham: 'Thức ăn cho mèo Premium', GiaTienSanPham: 180000, LoaiSanPham: 'Thức ăn', HinhAnh: 'https://images.pexels.com/photos/5632399/pexels-photo-5632399.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00008', TenSanPham: 'Snack cho chó (200g)', GiaTienSanPham: 45000, LoaiSanPham: 'Thức ăn', HinhAnh: 'https://images.pexels.com/photos/2317904/pexels-photo-2317904.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00009', TenSanPham: 'Snack cho mèo (150g)', GiaTienSanPham: 50000, LoaiSanPham: 'Thức ăn', HinhAnh: 'https://images.pexels.com/photos/2256059/pexels-photo-2256059.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00010', TenSanPham: 'Sữa cho thú cưng', GiaTienSanPham: 35000, LoaiSanPham: 'Thức ăn', HinhAnh: 'https://images.pexels.com/photos/3621644/pexels-photo-3621644.jpeg?auto=compress&cs=tinysrgb&w=400' },

  // Phụ kiện (Accessories)
  { MaSanPham: '00011', TenSanPham: 'Vòng cổ chó', GiaTienSanPham: 25000, LoaiSanPham: 'Phụ kiện', HinhAnh: 'https://images.pexels.com/photos/2255367/pexels-photo-2255367.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00012', TenSanPham: 'Vòng cổ mèo', GiaTienSanPham: 20000, LoaiSanPham: 'Phụ kiện', HinhAnh: 'https://images.pexels.com/photos/1595432/pexels-photo-1595432.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00013', TenSanPham: 'Dây xích chó', GiaTienSanPham: 40000, LoaiSanPham: 'Phụ kiện', HinhAnh: 'https://images.pexels.com/photos/2255367/pexels-photo-2255367.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00014', TenSanPham: 'Giường cho thú cưng', GiaTienSanPham: 200000, LoaiSanPham: 'Phụ kiện', HinhAnh: 'https://images.pexels.com/photos/5733390/pexels-photo-5733390.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00015', TenSanPham: 'Bát ăn thú cưng', GiaTienSanPham: 30000, LoaiSanPham: 'Phụ kiện', HinhAnh: 'https://images.pexels.com/photos/1974991/pexels-photo-1974991.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00016', TenSanPham: 'Đồ chơi cho chó', GiaTienSanPham: 60000, LoaiSanPham: 'Phụ kiện', HinhAnh: 'https://images.pexels.com/photos/4588417/pexels-photo-4588417.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00017', TenSanPham: 'Đồ chơi cho mèo', GiaTienSanPham: 50000, LoaiSanPham: 'Phụ kiện', HinhAnh: 'https://images.pexels.com/photos/1440391/pexels-photo-1440391.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00018', TenSanPham: 'Chuốt lông chó', GiaTienSanPham: 75000, LoaiSanPham: 'Phụ kiện', HinhAnh: 'https://images.pexels.com/photos/2255367/pexels-photo-2255367.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00019', TenSanPham: 'Lược chải lông mèo', GiaTienSanPham: 55000, LoaiSanPham: 'Phụ kiện', HinhAnh: 'https://images.pexels.com/photos/1595432/pexels-photo-1595432.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { MaSanPham: '00020', TenSanPham: 'Shampoo cho thú cưng', GiaTienSanPham: 85000, LoaiSanPham: 'Phụ kiện', HinhAnh: 'https://images.pexels.com/photos/3621644/pexels-photo-3621644.jpeg?auto=compress&cs=tinysrgb&w=400' }
];

const stockLevels = {
  '00001': 50, '00002': 30, '00003': 100, '00004': 75, '00005': 120,
  '00006': 20, '00007': 18, '00008': 45, '00009': 40, '00010': 60,
  '00011': 85, '00012': 95, '00013': 35, '00014': 10, '00015': 150,
  '00016': 25, '00017': 28, '00018': 15, '00019': 22, '00020': 18
};

const services = [
  { MaDichVu: 'DV001', TenDichVu: 'Khám tổng quát', LoaiDichVu: 'Khám bệnh' },
  { MaDichVu: 'DV002', TenDichVu: 'Tiêm phòng', LoaiDichVu: 'Tiêm chủng' },
  { MaDichVu: 'DV003', TenDichVu: 'Khám chuyên khoa', LoaiDichVu: 'Khám bệnh' },
  { MaDichVu: 'DV004', TenDichVu: 'Xét nghiệm máu', LoaiDichVu: 'Xét nghiệm' },
  { MaDichVu: 'DV005', TenDichVu: 'Siêu âm', LoaiDichVu: 'Chẩn đoán' },
  { MaDichVu: 'DV006', TenDichVu: 'Phẫu thuật nhỏ', LoaiDichVu: 'Phẫu thuật' },
  { MaDichVu: 'DV007', TenDichVu: 'Triệt sản', LoaiDichVu: 'Phẫu thuật' },
  { MaDichVu: 'DV008', TenDichVu: 'Chăm sóc răng miệng', LoaiDichVu: 'Nha khoa' },
];

module.exports = { branches, employeeTypes, employees, products, stockLevels, services };
