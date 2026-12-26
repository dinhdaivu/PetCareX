import { FormBuilder } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { BranchService } from '../../services/branch.service';
import { EmployeeSalaryComponent } from './employee-salary.component';

describe('Salary projections', () => {
  it('uses an explicit assumption when the staff list omits pay and invalidates stale previews', () => {
    const staff = [{ LoaiNhanVien: 'Bác sĩ' }, { LoaiNhanVien: 'Bác sĩ' }];
    TestBed.configureTestingModule({
      providers: [FormBuilder, { provide: BranchService, useValue: { getAllEmployees: () => of({ data: staff }) } }],
    });
    const component = TestBed.createComponent(EmployeeSalaryComponent).componentInstance;
    component.initForms();
    component.loadSalaryData();
    expect(component.hasSalaries).toBeFalse();
    component.updateForm.patchValue({ selectedType: 'Bác sĩ', newSalary: 12000000 });
    component.previewSalaryUpdate();
    expect(component.showUpdatePreview).toBeFalse();
    component.setAssumedSalary(10000000);
    component.previewSalaryUpdate();
    expect(component.previewUpdateData.totalBudgetIncrease).toBe(4000000);
    component.bulkForm.patchValue({ percentageIncrease: 5 });
    component.previewBulkUpdate();
    expect(component.previewBulkData.totalBudgetIncrease).toBe(1000000);
    component.setAssumedSalary(9000000);
    expect(component.showUpdatePreview).toBeFalse();
    expect(component.showBulkPreview).toBeFalse();
  });
});
