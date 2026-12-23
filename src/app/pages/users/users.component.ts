import { Component, OnInit } from '@angular/core';
import { Status, User } from '../../models';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { UserService } from '../../services/user.service';

/** The admin approves, deactivates and deletes accounts. */
@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  standalone: false,
})
export class UsersComponent implements OnInit {
  myId = this.auth.user.value?.id;
  users: User[] = [];
  filter = 'all';
  deletingId = ''; // the user waiting for the delete confirmation
  search = '';

  constructor(private auth: AuthService, private userService: UserService, private notify: NotificationService) {}

  ngOnInit() {
    this.userService.getAll().subscribe((list) => (this.users = list));
  }

  get shown(): User[] {
    const term = this.search.toLowerCase().trim();
    return this.users
      .filter((u) => this.filter === 'all' || u.status === this.filter)
      .filter((u) => (u.name + ' ' + u.email).toLowerCase().includes(term));
  }

  setStatus(user: User, status: Status) {
    user.status = status;
    this.userService.update(user).subscribe(() => {
      this.notify.show(status === 'active' ? 'Account activated' : 'Account deactivated');
    });
  }

  remove(user: User) {
    this.userService.remove(user.id!).subscribe(() => {
      this.users = this.users.filter((u) => u.id !== user.id);
      this.deletingId = '';
      this.notify.show('User deleted');
    });
  }
}
