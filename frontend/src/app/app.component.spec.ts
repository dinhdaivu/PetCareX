import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { AuthService } from './services/auth.service';

describe('PetCareX navigation', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  function render(role: 'guest' | 'customer' | 'staff'): HTMLElement {
    const auth = TestBed.inject(AuthService);
    spyOn(auth, 'isAuthenticated').and.returnValue(role !== 'guest');
    spyOn(auth, 'isCustomer').and.returnValue(role === 'customer');
    spyOn(auth, 'isStaff').and.returnValue(role === 'staff');
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('shows the clinic name and login link to guests', () => {
    const page = render('guest');
    expect(page.querySelector('nav .brand')?.textContent).toContain('PetCareX');
    expect(page.querySelector('a[href="/auth/login"]')).toBeTruthy();
  });

  it('shows the customer portal without employee management for customers', () => {
    const page = render('customer');
    expect(page.querySelector('a[href="/customer/appointments"]')).toBeTruthy();
    expect(page.querySelector('a[href="/admin/staff"]')).toBeNull();
  });

  it('shows the staff calendar and employee management for staff', () => {
    const page = render('staff');
    expect(page.querySelector('a[href="/appointments"]')).toBeTruthy();
    expect(page.querySelector('a[href="/admin/staff"]')).toBeTruthy();
    expect(page.querySelector('a[href="/auth/login"]')).toBeNull();
  });
});
