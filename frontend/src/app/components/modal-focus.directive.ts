import { AfterViewInit, Directive, ElementRef, HostListener, OnDestroy, inject } from '@angular/core';

/** Keeps keyboard navigation inside the open overlay and returns focus on dismissal. */
@Directive({
  selector: '[appModalFocus]',
  standalone: true,
  host: { role: 'dialog', 'aria-modal': 'true', tabindex: '-1' }
})
export class ModalFocusDirective implements AfterViewInit, OnDestroy {
  private host: HTMLElement = inject(ElementRef).nativeElement;
  private trigger = document.activeElement;

  ngAfterViewInit(): void {
    const heading = this.host.querySelector('h2, h3');
    if (heading) {
      heading.id ||= 'modal-title-' + this.host.getAttribute('appModalFocus');
      this.host.setAttribute('aria-labelledby', heading.id);
    }
    this.host.focus({ preventScroll: true });
  }

  @HostListener('keydown.tab', ['$event'])
  onTab(event: KeyboardEvent): void {
    const items = Array.from(this.host.querySelectorAll<HTMLElement>(
      'button:enabled, input:enabled, textarea:enabled, select:enabled, a[href], [tabindex="0"]'
    )).filter(el => el.getClientRects().length && el.tabIndex >= 0);
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || document.activeElement === this.host || document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  ngOnDestroy(): void {
    if (this.trigger instanceof HTMLElement && this.trigger.isConnected) {
      this.trigger.focus({ preventScroll: true });
    }
  }
}
