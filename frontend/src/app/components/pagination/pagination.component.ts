import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    @if (totalPages > 1) {
      <nav aria-label="Phân trang">
        <button aria-label="Trang trước" [disabled]="page <= 1" (click)="changePage.emit(page - 1)">
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        @for (n of pages; track n) {
          <button [attr.aria-current]="page === n ? 'page' : null" (click)="changePage.emit(n)">{{ n }}</button>
        }
        <button aria-label="Trang sau" [disabled]="page >= totalPages" (click)="changePage.emit(page + 1)">
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </nav>
    }
  `,
  styles: `
    nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 5px; margin: 20px 0; }
    button { border: 1px solid var(--line); border-radius: 9px; background: white; color: var(--text); width: clamp(32px, 9vw, 40px); height: 40px; font-weight: 650; }
    button:hover:enabled { border-color: var(--brand); }
    button[aria-current] { color: white; background: var(--brand); }
  `
})
export class PaginationComponent {
  @Input({ required: true }) page!: number;
  @Input({ required: true }) totalPages!: number;
  @Output() changePage = new EventEmitter<number>();

  get pages(): number[] {
    const start = Math.max(1, Math.min(this.page - 2, this.totalPages - 4));
    return Array.from({ length: Math.min(5, this.totalPages) }, (_, i) => start + i);
  }
}
