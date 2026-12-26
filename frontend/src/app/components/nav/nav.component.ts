import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../services/auth.service';
import { CustomerPortalService } from '../../services/customer-portal.service';

interface Destination { label: string; path: string; icon: string }
interface Section { title: string; links: Destination[] }

const staff: Section[] = [
  { title: 'Phòng khám', links: [
    { label: 'Tổng quan', path: '/admin/analytics', icon: 'chart-pie' },
    { label: 'Khách hàng', path: '/customers', icon: 'users' },
    { label: 'Thú cưng', path: '/pets', icon: 'paw' },
    { label: 'Lịch hẹn', path: '/appointments', icon: 'calendar-days' },
  ] },
  { title: 'Khám chữa bệnh', links: [
    { label: 'Hồ sơ khám', path: '/doctor/examinations/search', icon: 'folder-open' },
    { label: 'Tạo bệnh án', path: '/doctor/examinations/new', icon: 'stethoscope' },
    { label: 'Kê đơn thuốc', path: '/doctor/prescriptions/new', icon: 'file-prescription' },
    { label: 'Tra cứu thuốc', path: '/doctor/medicines/search', icon: 'capsules' },
  ] },
  { title: 'Vận hành', links: [
    { label: 'Nhân viên', path: '/admin/staff', icon: 'id-badge' },
    { label: 'Bảng lương', path: '/employees/salary', icon: 'wallet' },
    { label: 'Dịch vụ', path: '/branch/service-offerings', icon: 'hospital' },
    { label: 'Kho hàng', path: '/branch/inventory', icon: 'boxes-stacked' },
    { label: 'Hóa đơn', path: '/admin/invoices', icon: 'receipt' },
  ] },
  { title: 'Báo cáo', links: [
    { label: 'Doanh thu', path: '/branch/revenue-reports', icon: 'chart-line' },
    { label: 'Thống kê khách hàng', path: '/customers/statistics', icon: 'chart-column' },
  ] },
];
const customer: Section[] = [
  { title: 'Chăm sóc', links: [
    { label: 'Thú cưng của tôi', path: '/customer/pets', icon: 'paw' },
    { label: 'Lịch hẹn', path: '/customer/appointments', icon: 'calendar-days' },
    { label: 'Bác sĩ', path: '/customer/doctors', icon: 'user-doctor' },
    { label: 'Lịch sử', path: '/customer/history', icon: 'clock-rotate-left' },
  ] },
  { title: 'Mua sắm', links: [
    { label: 'Cửa hàng', path: '/customer/products', icon: 'store' },
    { label: 'Giỏ hàng', path: '/customer/cart', icon: 'bag-shopping' },
  ] },
];

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [RouterLink, NgTemplateOutlet],
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.css'
})
export class NavComponent {
  @ViewChild('finder') finder!: ElementRef<HTMLDialogElement>;
  @ViewChild('drawer') drawer!: ElementRef<HTMLDialogElement>;
  query = '';

  constructor(public auth: AuthService, public cart: CustomerPortalService, private router: Router) {
    router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.close();
        document.title = this.current + ' · PetCareX';
      }
    });
  }

  get sections(): Section[] {
    return this.auth.isStaff() ? staff : this.auth.isAuthenticated() ? customer : [];
  }

  get path(): string {
    const path = this.router.url.split(/[?#]/)[0];
    if (path === '/admin/staff/salary') return '/employees/salary';
    if (path.startsWith('/employees') && path !== '/employees/salary') return '/admin/staff';
    if (path.startsWith('/doctor/examination-history')) return '/doctor/examinations/search';
    return path;
  }

  get active(): Destination | undefined {
    return this.sections.flatMap(group => group.links)
      .filter(link => this.path === link.path || this.path.startsWith(link.path + '/'))
      .sort((a, b) => b.path.length - a.path.length)[0];
  }

  get current() { return this.active?.label ?? 'Hồ sơ cá nhân'; }
  get name(): string {
    const user = this.auth.getStoredUser();
    return user?.full_name || user?.username || 'Tài khoản';
  }

  get results() {
    const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    return this.sections.flatMap(group => group.links)
      .filter(link => fold(link.label).includes(fold(this.query.trim())));
  }

  close() {
    this.drawer?.nativeElement.close();
    this.finder?.nativeElement.close();
  }

  @HostListener('document:keydown', ['$event'])
  onShortcut(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open],.modal-overlay,.confirmation-overlay')) {
      event.preventDefault();
      this.openSearch();
    }
  }

  openSearch() {
    this.query = '';
    this.finder.nativeElement.showModal();
  }

  firstResult() {
    const first = this.results[0];
    if (first) {
      this.close();
      this.router.navigateByUrl(first.path);
    }
  }
}
