import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { CustomerStatisticsService } from '../../services/customer-statistics.service';
import { CustomerStatisticsComponent } from './customer-statistics.component';

describe('Customer statistics', () => {
  const base = `${environment.apiUrl}/api/customers`;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CustomerStatisticsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('waits for the reports and shows the staff API fields', () => {
    const fixture = TestBed.createComponent(CustomerStatisticsComponent);
    fixture.detectChanges();
    http.expectOne(base + '/statistics/overview').flush({
      totalCustomers: 1, totalSpending: 25000, tierDistribution: { 'than-thiet': 1 },
    });
    http.expectOne(base + '/statistics/inactive?days=30').flush([{
      HoTen: 'Nguyễn An', lastPurchaseDate: '2026-03-01', daysSinceLastPurchase: 38,
    }]);
    expect(fixture.componentInstance.loading).toBeTrue();
    http.expectOne(base + '/statistics/trends?months=6').flush([
      { month: '3/2026', transactionCount: 2, totalSpending: 25000 },
    ]);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('[role="status"]')).toBeNull();
    expect(page.querySelector('.tier-item')?.textContent).toContain('Thân thiết');
    expect(page.querySelector('.inactive-item')?.textContent).toContain('38 ngày');
    expect(page.querySelector('tbody')?.textContent).toContain('3/2026');
  });

  it('clears the loading state on a failed request', () => {
    const fixture = TestBed.createComponent(CustomerStatisticsComponent);
    fixture.detectChanges();
    http.expectOne(base + '/statistics/inactive?days=30').flush([]);
    http.expectOne(base + '/statistics/trends?months=6').flush([]);
    http.expectOne(base + '/statistics/overview').flush(null, { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(fixture.componentInstance.loading).toBeFalse();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
  });

  it('downloads the CSV text from the JSON response, preserving Vietnamese names', async () => {
    const csv = 'HoTen,TenHang\n"Nguyễn An","Thân thiết"\n';
    let file!: Blob;
    TestBed.inject(CustomerStatisticsService).exportCustomersToCSV().subscribe(blob => file = blob);
    http.expectOne(base + '/export/csv').flush({ csv });
    expect(file.type).toContain('text/csv');
    expect(await file.text()).toEqual(csv);
  });
});
