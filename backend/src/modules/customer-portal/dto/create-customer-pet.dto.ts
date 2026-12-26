import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  Min,
} from 'class-validator';

// The form sends '' for a date that was left empty
const emptyToUndefined = ({ value }: { value: unknown }) =>
  value === '' ? undefined : value;

// Lengths match the THUCUNG columns
export class CreateCustomerPetDto {
  @IsString()
  @IsNotEmpty({ message: 'Tên thú cưng là bắt buộc' })
  @MaxLength(20, { message: 'Tên thú cưng tối đa 20 ký tự' })
  tenThuCung: string;

  @IsString()
  @Length(2, 2, { message: 'Giống loài không hợp lệ' })
  maChungLoai: string;

  @IsIn(['Đực', 'Cái'], { message: 'Giới tính không hợp lệ' })
  gioiTinh: string;

  @IsOptional()
  @IsNumber({}, { message: 'Cân nặng không hợp lệ' })
  @Min(0, { message: 'Cân nặng không hợp lệ' })
  canNang?: number;

  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Màu sắc tối đa 50 ký tự' })
  mauSac?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsDateString({}, { message: 'Ngày sinh không hợp lệ' })
  ngaySinh?: string;
}
