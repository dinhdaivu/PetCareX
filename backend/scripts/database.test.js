const { test } = require('node:test');
const assert = require('node:assert/strict');
const { DataSource } = require('typeorm');
const { localOptions, initialize, seed } = require('./database');

function options(overrides = {}) {
  const values = {
    NODE_ENV: 'development',
    DATABASE_NAME: 'PetCareX_test',
    DATABASE_USERNAME: 'test',
    DATABASE_PASSWORD: 'test',
    ...overrides,
  };
  return localOptions({ get: (key) => values[key] });
}

test('require an explicit development database and credentials', () => {
  assert.throws(() => options({ NODE_ENV: 'production' }), /development/);
  assert.throws(() => options({ DATABASE_NAME: 'Master' }), /user database/);
  assert.throws(() => options({ DATABASE_PASSWORD: '' }), /DATABASE_PASSWORD/);
  const config = options();
  assert.equal(config.type, 'mssql');
  assert.equal(config.port, 1433);
  assert.equal(config.synchronize, false);
});

test('only initialize an empty database', async () => {
  let calls = 0;
  const db = {
    query: async () => [{ name: 'existing' }],
    synchronize: async () => {
      calls++;
    },
  };
  await assert.rejects(initialize(db), /already contains tables/);
  assert.equal(calls, 0);
  db.query = async () => [];
  await initialize(db);
  assert.equal(calls, 1);
});

test('generate SQL Server schema from application metadata for an empty catalog', async () => {
  const db = new DataSource(options());
  await db.buildMetadatas();
  const runner = db.createQueryRunner();
  runner.getTables = async () => [];
  runner.getViews = async () => [];
  db.createQueryRunner = () => runner;
  const sql = await db.driver.createSchemaBuilder().log();
  const creates = sql.upQueries
    .map((q) => q.query)
    .filter((q) => q.startsWith('CREATE TABLE'));
  assert.equal(creates.length, db.entityMetadatas.length);
  assert.ok(creates.some((q) => q.includes('"users"')));
  const appointments = creates.find((q) => q.includes('"LICHHEN"'));
  for (const field of [
    'MaChiNhanh',
    'MaDichVu',
    'GioBatDau',
    'GioKetThuc',
    'GhiChu',
  ]) {
    assert.ok(appointments.includes('"' + field + '"'));
  }
});

test('seed rows fit the mapped columns and a second run preserves inventory', async () => {
  const db = new DataSource(options());
  await db.buildMetadatas();
  const tables = new Map();
  const manager = {
    getRepository(name) {
      const metadata = db.getMetadata(name);
      if (!tables.has(name)) tables.set(name, new Map());
      const rows = tables.get(name);
      return {
        metadata,
        existsBy: async (key) => rows.has(JSON.stringify(key)),
        async insert(row) {
          const id = JSON.stringify(metadata.getEntityIdMap(row));
          assert.ok(!rows.has(id));
          for (const [key, value] of Object.entries(row)) {
            const column = metadata.findColumnWithPropertyName(key);
            assert.ok(column, name + '.' + key);
            assert.notEqual(value, undefined);
            if (column.length && value != null)
              assert.ok(
                value.length <= Number(column.length),
                name + '.' + key,
              );
          }
          rows.set(id, { ...row });
        },
      };
    },
  };
  await seed(manager);
  const inventory = tables.get('CHI_TIET_TON_KHO');
  assert.equal(inventory.size, 100);
  assert.equal(tables.get('CHUNGLOAITHUCUNG').size, 24);
  assert.equal(tables.get('HANGTHANHVIEN').size, 3);
  assert.equal(tables.get('CUNGCAPDICHVU').size, 40);
  const [id, item] = inventory.entries().next().value;
  item.SoLuong = 7;
  await seed(manager);
  assert.equal(inventory.get(id).SoLuong, 7);
});
