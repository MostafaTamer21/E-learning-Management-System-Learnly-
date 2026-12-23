import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { User } from './models';
import { APP_NAME } from './config';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
})
export class AppComponent implements OnDestroy {
  appName = APP_NAME;
  user: User | null = null;
  subscription: Subscription;

  // the menu of every role
  menus: Record<string, { label: string; link: string; icon: string }[]> = {
    student: [
      { label: 'Dashboard', link: '/dashboard', icon: 'dashboard' },
      { label: 'My Courses', link: '/courses', icon: 'menu_book' },
      { label: 'My Grades', link: '/grades', icon: 'grade' },
    ],
    instructor: [
      { label: 'Dashboard', link: '/dashboard', icon: 'dashboard' },
      { label: 'My Courses', link: '/courses', icon: 'menu_book' },
      { label: 'Assignments', link: '/assignments', icon: 'assignment' },
      { label: 'Grading', link: '/grading', icon: 'rate_review' },
      { label: 'Progress', link: '/progress', icon: 'trending_up' },
    ],
    admin: [
      { label: 'Dashboard', link: '/dashboard', icon: 'dashboard' },
      { label: 'Courses', link: '/courses', icon: 'library_books' },
      { label: 'Users', link: '/users', icon: 'groups' },
      { label: 'Enrollments', link: '/enrollments', icon: 'how_to_reg' },
    ],
  };

  constructor(public auth: AuthService, public router: Router) {
    // the BehaviorSubject always gives the latest user, so the menu changes after login / logout
    this.subscription = this.auth.user.subscribe((user) => (this.user = user));
  }

  ngOnDestroy() {
    this.subscription.unsubscribe(); // Lab 6: unsubscribe when the component is destroyed
  }
}
