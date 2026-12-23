import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { APP_NAME } from '../../config';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  standalone: false,
})
export class LoginComponent implements OnInit {
  appName = APP_NAME;
  loginForm!: FormGroup;
  error = '';

  constructor(private formBuilder: FormBuilder, private auth: AuthService, private router: Router) {}

  ngOnInit() {
   
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  fill(email: string, password: string) {
    this.loginForm = this.formBuilder.group({
      email: [email, [Validators.required, Validators.email]],
      password: [password, [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit() {
    this.error = '';
    const { email, password } = this.loginForm.value;
    this.auth.login(email, password).subscribe(
      (user) => {
        if (!user) this.error = 'Wrong email or password.';
        else if (user.status === 'pending') this.error = 'Your account is waiting for admin approval.';
        else if (user.status === 'deactivated') this.error = 'Your account is deactivated.';
        else {
          this.auth.setUser(user);
          this.router.navigate(['/dashboard']);
        }
      },
      () => (this.error = 'Could not reach the server.')
    );
  }
}
