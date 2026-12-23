import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Course, Enrollment, User } from '../../models';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';
import { NotificationService } from '../../services/notification.service';
import { UserService } from '../../services/user.service';

/** The admin assigns students to courses. */
@Component({
  selector: 'app-enrollments',
  templateUrl: './enrollments.component.html',
  standalone: false,
})
export class EnrollmentsComponent implements OnInit {
  courses: Course[] = [];
  users: User[] = [];
  enrollments: Enrollment[] = [];
  form!: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private courseService: CourseService,
    private userService: UserService,
    private enrollmentService: EnrollmentService,
    private notify: NotificationService
  ) {}

  ngOnInit() {
    this.buildForm();
    this.courseService.getAll().subscribe((list) => (this.courses = list.filter((c) => c.status === 'active')));
    this.userService.getAll().subscribe((list) => (this.users = list));
    this.enrollmentService.getAll().subscribe((list) => (this.enrollments = list));
  }

  buildForm(courseId = '') {
    this.form = this.formBuilder.group({
      courseId: [courseId, Validators.required],
      studentId: ['', Validators.required],
    });
  }

  get courseId(): string {
    return this.form.value.courseId;
  }

  /** the students of the selected course */
  get enrolled() {
    return this.enrollments
      .filter((e) => e.courseId === this.courseId)
      .map((e) => ({ enrollment: e, student: this.users.find((u) => u.id === e.studentId) }));
  }

  /** active students who are not in the selected course yet */
  get available(): User[] {
    const ids = this.enrollments.filter((e) => e.courseId === this.courseId).map((e) => e.studentId);
    return this.users.filter((u) => u.role === 'student' && u.status === 'active' && !ids.includes(u.id!));
  }

  assign() {
    const enrollment: Enrollment = { courseId: this.courseId, studentId: this.form.value.studentId, completed: [] };
    this.enrollmentService.add(enrollment).subscribe((res) => {
      enrollment.id = res.name;
      this.enrollments.push(enrollment);
      this.buildForm(enrollment.courseId);
      this.notify.show('Student assigned to the course');
    });
  }

  remove(e: Enrollment) {
    this.enrollmentService.remove(e.id!).subscribe(() => {
      this.enrollments = this.enrollments.filter((x) => x.id !== e.id);
      this.notify.show('Student removed from the course');
    });
  }
}
