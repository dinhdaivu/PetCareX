import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.auth.isAuthenticated()) return true;
    this.router.navigate(['/auth/login']);
    return false;
  }
}

/** Staff pages: signed-in customers go to the customer portal instead */
@Injectable({ providedIn: 'root' })
export class StaffGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    if (!this.auth.isAuthenticated()) return this.router.createUrlTree(['/auth/login']);
    if (this.auth.isStaff()) return true;
    return this.router.createUrlTree([this.auth.getDefaultRoute()]);
  }
}
