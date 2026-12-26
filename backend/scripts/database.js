const { existsSync } = require('node:fs');
const { ConfigService } = require('@nestjs/config');
const { DataSource } = require('typeorm');
const {
  PetTypesAndBreedsSetup,
} = require('../src/modules/customer/pet-types.db-setup');
const { databaseOptions } = require('../src/database.config');
const {
  branches,
  employeeTypes,
  employees,
  products,
  stockLevels,
  services,
} = require('./demo-data');

function localOptions(config) {
  if (config.get('NODE_ENV') !== 'development') {
    throw new Error(
      'Use NODE_ENV=development and a dedicated SQL Server database. See backend/.env.example.',
    );
  }
  for (const key of [
    'DATABASE_NAME',
    'DATABASE_USERNAME',
    'DATABASE_PASSWORD',
  ]) {
    if (!config.get(key)?.trim())
      throw new Error('Missing ' + key + ' in backend/.env');
  }
  const options = databaseOptions(config);
  if (/^(master|model|msdb|tempdb)$/i.test(options.database.trim())) {
    throw new Error('Choose a user database for PetCareX.');
  }
  return options;
}

async function initialize(db) {
  const tables = await db.query(
    'SELECT TOP (1) name FROM sys.tables WHERE is_ms_shipped = 0',
  );
  if (tables.length) {
    throw new Error(
      'Database already contains tables. Use an empty database for db:init.',
    );
  }
  await db.synchronize();
}

async function seed(manager) {
  // Keep existing records, including any inventory changes since the last run.
  async function addMissing(table, rows) {
    const repo = manager.getRepository(table);
    for (const row of rows) {
      const where = repo.metadata.getEntityIdMap(row);
      if (!where) throw new Error('Missing demo key for ' + table);
      if (!(await repo.existsBy(where))) await repo.insert(row);
    }
  }

  const { petTypes, breeds } = PetTypesAndBreedsSetup.catalog();
  await addMissing('LOAITHUCUNG', petTypes);
  await addMissing('CHUNGLOAITHUCUNG', breeds);
  await addMissing('HANGTHANHVIEN', [
    { TenHang: 'Cơ bản', GiamGia: 0, DiemTichLuyToiThieu: 0 },
    { TenHang: 'Thân thiết', GiamGia: 0.05, DiemTichLuyToiThieu: 100 },
    { TenHang: 'VIP', GiamGia: 0.1, DiemTichLuyToiThieu: 240 },
  ]);
  await addMissing('CHINHANH', branches);
  await addMissing('KHOA', [{ MaKhoa: 'TY', TenKhoa: 'Thú y' }]);
  await addMissing('LOAINHANVIEN_LUONG', employeeTypes);
  await addMissing(
    'NHANVIEN',
    employees.map((row) => ({
      ...row,
      NgayVaoLam: new Date(),
      MaKhoa: row.LoaiNhanVien === 'Bác sĩ' ? 'TY' : null,
    })),
  );
  await addMissing(
    'KHO',
    branches.map((b) => ({ MaKho: b.MaChiNhanh })),
  );
  await addMissing('SANPHAM', products);
  await addMissing(
    'THUOC',
    products
      .filter((p) => p.LoaiSanPham === 'Thuốc')
      .map(({ MaSanPham }) => ({ MaSanPham })),
  );
  await addMissing(
    'CHI_TIET_TON_KHO',
    branches.flatMap((b) =>
      products.map((p) => ({
        MaKho: b.MaChiNhanh,
        MaSanPham: p.MaSanPham,
        SoLuong: stockLevels[p.MaSanPham],
      })),
    ),
  );
  await addMissing('DICHVUYTE', services);
  await addMissing(
    'CUNGCAPDICHVU',
    branches.flatMap((b) =>
      services.map((s) => ({
        MaChiNhanh: b.MaChiNhanh,
        MaDichVu: s.MaDichVu,
      })),
    ),
  );
}

async function main(action) {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const db = new DataSource(localOptions(new ConfigService()));
  await db.initialize();
  try {
    if (action === 'init') await initialize(db);
    else if (action === 'seed') await db.transaction(seed);
    else throw new Error('Expected init or seed.');
    console.log(
      'SQL Server ' + action + ' completed for ' + db.options.database,
    );
  } finally {
    await db.destroy();
  }
}

if (require.main === module) {
  main(process.argv[2]).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { localOptions, initialize, seed };
