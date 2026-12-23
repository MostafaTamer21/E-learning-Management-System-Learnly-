import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { User } from '../models';
import { UserService } from './user.service';


@Injectable({ providedIn: 'root' })
export class AuthService {
  user = new BehaviorSubject<User | null>(null);

  constructor(private userService: UserService, private router: Router) {
    const saved = localStorage.getItem('learnly_user'); // stay logged in after a page refresh
    if (saved) this.user.next(JSON.parse(saved));
  }

  /** Finds the user with this email and password (undefined if there is none). Uses the map operator (Lab 6). */
  login(email: string, password: string): Observable<User | undefined> {
    return this.userService.getAll().pipe(
      map((users) => users.find((u) => u.email === email.trim().toLowerCase() && u.password === password))
    );
  }

  setUser(user: User) {
    localStorage.setItem('learnly_user', JSON.stringify(user));
    this.user.next(user);
  }

  logout() {
    localStorage.removeItem('learnly_user');
    this.user.next(null);
    this.router.navigate(['/login']);
  }
}
