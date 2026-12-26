import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { CreateCustomerPetDto } from './create-customer-pet.dto';

describe('CreateCustomerPetDto', () => {
  const pet = {
    tenThuCung: 'Bông',
    maChungLoai: '02',
    gioiTinh: 'Đực',
    canNang: null,
    mauSac: '',
    ngaySinh: '',
  };
  const invalidFields = (changes: object) =>
    validateSync(
      plainToInstance(CreateCustomerPetDto, { ...pet, ...changes }),
    ).map((error) => error.property);

  it('accepts the form with its optional fields left empty', () => {
    expect(invalidFields({})).toEqual([]);
  });

  it.each([
    ['tenThuCung', 'a'.repeat(21)],
    ['maChungLoai', ''],
    ['gioiTinh', 'x'],
    ['canNang', -1],
    ['mauSac', 'a'.repeat(51)],
    ['ngaySinh', 'not a date'],
  ])('rejects a bad %s', (field, value) => {
    expect(invalidFields({ [field]: value })).toEqual([field]);
  });
});
