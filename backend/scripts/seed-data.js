const { branches, employeeTypes, employees, products, stockLevels, services } = require('./demo-data');
const { Client } = require('pg');
require('dotenv').config();

async function seedData() {
  const client = new Client({
    host: process.env.DATABASE_HOST,
    port: parseInt(process.env.DATABASE_PORT || '5432'),
    user: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME || 'postgres',
    ssl: process.env.DATABASE_SSL === 'true' ? {
      rejectUnauthorized: false
    } : false,
  });

  try {
    console.log('Connecting to database...');
    await client.connect();
    console.log('Connected successfully!');

    // ============ INSERT CHI NHÁNH (BRANCHES) ============
    console.log('\n Inserting Chi Nhánh (Branches)...');


    for (const branch of branches) {
      try {
        await client.query(
          `INSERT INTO "CHINHANH" ("MaChiNhanh", "TenChiNhanh", "DiaChi", "SDT", "ThoiGianMoCua", "ThoiGianDongCua") 
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT ("MaChiNhanh") DO UPDATE 
           SET "TenChiNhanh" = $2, "DiaChi" = $3, "SDT" = $4`,
          [branch.MaChiNhanh, branch.TenChiNhanh, branch.DiaChi, branch.SDT, branch.ThoiGianMoCua, branch.ThoiGianDongCua]
        );
        console.log(`  ✓ ${branch.TenChiNhanh} (${branch.MaChiNhanh})`);
      } catch (err) {
        console.log(`  ⚠ ${branch.TenChiNhanh} - ${err.message}`);
      }
    }

    // ============ INSERT LOẠI NHÂN VIÊN - LƯƠNG (EMPLOYEE TYPES) ============
    console.log('\n💰 Creating Loại Nhân Viên - Lương...');


    for (const type of employeeTypes) {
      try {
        await client.query(
          `INSERT INTO "LOAINHANVIEN_LUONG" ("LoaiNhanVien", "Luong") 
           VALUES ($1, $2)
           ON CONFLICT ("LoaiNhanVien") DO UPDATE 
           SET "Luong" = $2`,
          [type.LoaiNhanVien, type.Luong]
        );
        console.log(`  ✓ ${type.LoaiNhanVien}`);
      } catch (err) {
        console.log(`  ⚠ ${type.LoaiNhanVien} - ${err.message}`);
      }
    }

    // ============ INSERT NHÂN VIÊN (EMPLOYEES) ============
    console.log('\n👨‍⚕️ Inserting Nhân Viên (Employees)...');


    for (const emp of employees) {
      try {
        await client.query(
          `INSERT INTO "NHANVIEN" ("MaNhanVien", "HoTen", "NgaySinh", "SDT", "MaChiNhanh", "LoaiNhanVien", "NgayVaoLam") 
           VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE)
           ON CONFLICT ("MaNhanVien") DO UPDATE 
           SET "HoTen" = $2, "NgaySinh" = $3, "SDT" = $4, "MaChiNhanh" = $5, "LoaiNhanVien" = $6`,
          [emp.MaNhanVien, emp.HoTen, emp.NgaySinh, emp.SDT, emp.MaChiNhanh, emp.LoaiNhanVien]
        );
        console.log(`  ✓ ${emp.HoTen} (${emp.MaNhanVien}) - ${emp.LoaiNhanVien}`);
      } catch (err) {
        console.log(`  ⚠ ${emp.HoTen} - ${err.message}`);
      }
    }

    // ============ INSERT KHO (WAREHOUSES) ============
    console.log('\n🏢 Creating Kho (Warehouses)...');

    for (const branch of branches) {
      try {
        await client.query(
          `INSERT INTO "KHO" ("MaKho") 
           VALUES ($1)
           ON CONFLICT ("MaKho") DO NOTHING`,
          [branch.MaChiNhanh]
        );
        console.log(`  ✓ Kho ${branch.TenChiNhanh}`);
      } catch (err) {
        if (!err.message.includes('duplicate')) {
          console.log(`  ⚠ Kho ${branch.TenChiNhanh} - ${err.message}`);
        }
      }
    }

    // ============ INSERT SẢN PHẨM (PRODUCTS) ============
    console.log('\n📦 Inserting Sản Phẩm (Products)...');


    for (const product of products) {
      try {
        await client.query(
          `INSERT INTO "SANPHAM" ("MaSanPham", "TenSanPham", "GiaTienSanPham", "LoaiSanPham", "HinhAnh") 
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT ("MaSanPham") DO UPDATE 
           SET "TenSanPham" = $2, "GiaTienSanPham" = $3, "LoaiSanPham" = $4, "HinhAnh" = $5`,
          [product.MaSanPham, product.TenSanPham, product.GiaTienSanPham, product.LoaiSanPham, product.HinhAnh]
        );
        console.log(`  ✓ ${product.TenSanPham} (${product.MaSanPham})`);
      } catch (err) {
        console.log(`  ⚠ ${product.TenSanPham} - ${err.message}`);
      }
    }

    // ============ INSERT THUỐC (MEDICINES INTO THUOC TABLE) ============
    console.log('\n Inserting Medicines into THUOC table...');

    const medicines = products.filter(p => p.LoaiSanPham === 'Thuốc');
    for (const medicine of medicines) {
      try {
        await client.query(
          `INSERT INTO "THUOC" ("MaSanPham") 
           VALUES ($1)
           ON CONFLICT ("MaSanPham") DO NOTHING`,
          [medicine.MaSanPham]
        );
        console.log(`  ✓ ${medicine.TenSanPham} added to THUOC`);
      } catch (err) {
        console.log(`  ⚠ ${medicine.TenSanPham} - ${err.message}`);
      }
    }

    // ============ INSERT CHI TIẾT TỒN KHO (INVENTORY DETAILS) ============
    console.log('\n Creating Inventory Stock Levels...');

    // Initialize inventory for each product in each branch warehouse

    let inventoryCount = 0;
    for (const branch of branches) {
      for (const product of products) {
        try {
          await client.query(
            `INSERT INTO "CHI_TIET_TON_KHO" ("MaKho", "MaSanPham", "SoLuong") 
             VALUES ($1, $2, $3)
             ON CONFLICT ("MaKho", "MaSanPham") DO UPDATE 
             SET "SoLuong" = $3`,
            [branch.MaChiNhanh, product.MaSanPham, stockLevels[product.MaSanPham] || 50]
          );
          inventoryCount++;
        } catch (err) {
          if (!err.message.includes('duplicate')) {
            console.log(`  ⚠ Inventory error: ${err.message}`);
          }
        }
      }
    }
    console.log(`  ✓ Created ${inventoryCount} inventory records`);

    // ============ INSERT DỊCH VỤ Y TẾ (MEDICAL SERVICES) ============
    console.log('\n🏥 Creating Dịch Vụ Y Tế (Medical Services)...');


    for (const service of services) {
      try {
        await client.query(
          `INSERT INTO "DICHVUYTE" ("MaDichVu", "TenDichVu", "LoaiDichVu") 
           VALUES ($1, $2, $3)
           ON CONFLICT ("MaDichVu") DO UPDATE 
           SET "TenDichVu" = $2, "LoaiDichVu" = $3`,
          [service.MaDichVu, service.TenDichVu, service.LoaiDichVu]
        );
        console.log(`  ✓ ${service.TenDichVu} (${service.MaDichVu})`);
      } catch (err) {
        console.log(`  ⚠ ${service.TenDichVu} - ${err.message}`);
      }
    }

    // ============ INSERT CUNG CẤP DỊCH VỤ (SERVICE-BRANCH MAPPINGS) ============
    console.log('\n🔗 Linking Services to Branches...');

    let serviceMappingCount = 0;
    for (const branch of branches) {
      for (const service of services) {
        try {
          await client.query(
            `INSERT INTO "CUNGCAPDICHVU" ("MaChiNhanh", "MaDichVu") 
             VALUES ($1, $2)
             ON CONFLICT ("MaChiNhanh", "MaDichVu") DO NOTHING`,
            [branch.MaChiNhanh, service.MaDichVu]
          );
          serviceMappingCount++;
        } catch (err) {
          if (!err.message.includes('duplicate')) {
            console.log(`  ⚠ Mapping error: ${err.message}`);
          }
        }
      }
    }
    console.log(`  ✓ Created ${serviceMappingCount} service-branch mappings`);

    console.log('\n  Data seeding completed successfully!');

  } catch (error) {
    console.error('\n Error during data seeding:', error.message);
    process.exit(1);
  } finally {
    await client.end();
    console.log('\nDatabase connection closed.');
  }
}

seedData();
