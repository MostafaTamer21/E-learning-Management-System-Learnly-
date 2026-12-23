import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guards (Lab 7: "protect the routes from unauthorized users using Guards").
 * A guard returns true to open the page, or sends the user somewhere else with router.navigate().
 */

/** every page of the app: the user must be logged in */
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.auth.user.value) return true;
    this.router.navigate(['/login']);
    return false;
  }
}

/** pages of the students */
@Injectable({ providedIn: 'root' })
export class StudentGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    const user = this.auth.user.value;
    if (user && user.role === 'student') return true;
    this.router.navigate([user ? '/dashboard' : '/login']);
    return false;
  }
}

/** pages of the instructors */
@Injectable({ providedIn: 'root' })
export class InstructorGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    const user = this.auth.user.value;
    if (user && user.role === 'instructor') return true;
    this.router.navigate([user ? '/dashboard' : '/login']);
    return false;
  }
}

/** pages of the administrators */
@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    const user = this.auth.user.value;
    if (user && user.role === 'admin') return true;
    this.router.navigate([user ? '/dashboard' : '/login']);
    return false;
  }
}

/** pages for instructors and administrators (create / edit a course) */
@Injectable({ providedIn: 'root' })
export class StaffGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    const user = this.auth.user.value;
    if (user && (user.role === 'instructor' || user.role === 'admin')) return true;
    this.router.navigate([user ? '/dashboard' : '/login']);
    return false;
  }
}
