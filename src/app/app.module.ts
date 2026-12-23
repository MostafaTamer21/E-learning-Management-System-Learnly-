import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { BrowserModule } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { CourseCardComponent } from './components/course-card.component';
import { PageHeaderComponent } from './components/page-header.component';
import { StatCardComponent } from './components/stat-card.component';
import { AdminGuard, AuthGuard, InstructorGuard, StaffGuard, StudentGuard } from './guards/auth.guard';
import { AssignmentsComponent } from './pages/assignments/assignments.component';
import { CourseDetailComponent } from './pages/course-detail/course-detail.component';
import { CourseFormComponent } from './pages/course-form/course-form.component';
import { CoursesComponent } from './pages/courses/courses.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { EnrollmentsComponent } from './pages/enrollments/enrollments.component';
import { GradingComponent } from './pages/grading/grading.component';
import { LoginComponent } from './pages/login/login.component';
import { MyGradesComponent } from './pages/my-grades/my-grades.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { ProgressComponent } from './pages/progress/progress.component';
import { RegisterComponent } from './pages/register/register.component';
import { UsersComponent } from './pages/users/users.component';

// The routes (Lab 7). Order matters: the first match wins, the wildcard ** goes last.
// canActivate = the guards that protect the page.
const appRoutes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'courses', component: CoursesComponent, canActivate: [AuthGuard] },
  { path: 'courses/new', component: CourseFormComponent, canActivate: [StaffGuard] },
  { path: 'courses/:id/edit', component: CourseFormComponent, canActivate: [StaffGuard] },
  { path: 'courses/:id', component: CourseDetailComponent, canActivate: [AuthGuard] },
  { path: 'grades', component: MyGradesComponent, canActivate: [StudentGuard] },
  { path: 'assignments', component: AssignmentsComponent, canActivate: [InstructorGuard] },
  { path: 'grading', component: GradingComponent, canActivate: [InstructorGuard] },
  { path: 'progress', component: ProgressComponent, canActivate: [InstructorGuard] },
  { path: 'users', component: UsersComponent, canActivate: [AdminGuard] },
  { path: 'enrollments', component: EnrollmentsComponent, canActivate: [AdminGuard] },
  { path: 'notFound', component: NotFoundComponent },
  { path: '**', redirectTo: 'notFound' }, // wildcard: any other URL
];

@NgModule({
  declarations: [
    AppComponent, PageHeaderComponent, StatCardComponent, CourseCardComponent,
    LoginComponent, RegisterComponent, DashboardComponent, CoursesComponent, CourseDetailComponent,
    CourseFormComponent, AssignmentsComponent, GradingComponent, ProgressComponent, MyGradesComponent,
    UsersComponent, EnrollmentsComponent, NotFoundComponent,
  ],
  imports: [
    BrowserModule, HttpClientModule, FormsModule, ReactiveFormsModule, RouterModule.forRoot(appRoutes),
    // Angular Material (bonus requirement)
    MatButtonModule, MatCheckboxModule, MatFormFieldModule, MatIconModule, MatInputModule,
    MatProgressBarModule, MatSelectModule, MatSnackBarModule,
  ],
  providers: [provideAnimationsAsync()],
  bootstrap: [AppComponent],
})
export class AppModule {}
