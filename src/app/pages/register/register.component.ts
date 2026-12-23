import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { APP_NAME } from '../../config';
import { NotificationService } from '../../services/notification.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  standalone: false,
})
export class RegisterComponent implements OnInit {
  appName = APP_NAME;
  form!: FormGroup;
  error = '';

  constructor(
    private formBuilder: FormBuilder,
    private userService: UserService,
    private router: Router,
    private notify: NotificationService
  ) {}

  ngOnInit() {
    this.form = this.formBuilder.group({
      role: ['student', Validators.required],
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6), Validators.pattern('^(?=.*[A-Za-z])(?=.*[0-9]).*$')]],
      confirm: ['', Validators.required],
      terms: [false, Validators.requiredTrue],
    });
  }

  onSubmit() {
    const v = this.form.value;
    this.error = '';
    if (v.password !== v.confirm) {
      this.error = 'The two passwords do not match.';
      return;
    }
    // look for an account with the same email, then create the new account (status "pending")
    this.userService.getAll().subscribe((users) => {
      const email = v.email.trim().toLowerCase();
      if (users.some((u) => u.email === email)) {
        this.error = 'This email is already registered.';
        return;
      }
      this.userService
        .add({ name: v.name.trim(), email, password: v.password, role: v.role, status: 'pending' })
        .subscribe(() => {
          this.notify.show('Account created. Wait until the admin approves it.');
          this.router.navigate(['/login']);
        });
    });
  }
}
