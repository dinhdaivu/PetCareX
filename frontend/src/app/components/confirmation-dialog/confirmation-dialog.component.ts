import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationService, ConfirmationDialog } from '../../services/confirmation.service';

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  template: `
    <dialog #prompt aria-labelledby="confirm-title" aria-describedby="confirm-message"
      (cancel)="$event.preventDefault(); resolve(false)">
      <h2 id="confirm-title">{{ current?.title }}</h2>
      <p id="confirm-message">{{ current?.message }}</p>
      <footer>
        <button autofocus (click)="resolve(false)">{{ current?.cancelText || 'Hủy' }}</button>
        <button [class]="current?.type || 'danger'" (click)="resolve(true)">
          {{ current?.confirmText || 'Xác nhận' }}
        </button>
      </footer>
    </dialog>
  `,
  styles: `
    dialog { border: none; border-radius: 18px; color: var(--ink); margin: auto; padding: 26px; width: min(420px, 92vw); }
    dialog::backdrop { background: #09282185; }
    h2 { font-size: 20px; }
    p { color: var(--muted); margin: 12px 0 22px; overflow-wrap: anywhere; }
    footer { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 12px; }
    button { background: var(--soft); color: var(--ink); border-radius: 10px; font-weight: 700; border: 0; padding: 11px 22px; }
    .danger, .warning, .info { background: var(--danger); color: white; }
    .info { background: var(--brand); }
    .warning { background: var(--warning); }
  `
})
export class ConfirmationDialogComponent {
  @ViewChild('prompt', { static: true }) prompt!: ElementRef<HTMLDialogElement>;
  current?: ConfirmationDialog;
  private service = inject(ConfirmationService);

  constructor() {
    this.service.confirmation$.pipe(takeUntilDestroyed()).subscribe(dialog => {
      this.current = dialog;
      this.prompt.nativeElement.showModal();
    });
  }

  resolve(confirmed: boolean) {
    this.prompt.nativeElement.close();
    this.service.sendResult(confirmed);
  }
}
