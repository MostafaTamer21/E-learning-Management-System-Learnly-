import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Course, Enrollment, Material } from '../../models';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';
import { MaterialService } from '../../services/material.service';
import { NotificationService } from '../../services/notification.service';
import { ProgressService } from '../../services/progress.service';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  standalone: false,
})
export class CoursesComponent implements OnInit {
  user = this.auth.user.value!;
  courses: Course[] = [];
  materials: Material[] = [];
  enrollments: Enrollment[] = [];
  search = ''; // two-way binding with [(ngModel)]

  constructor(
    private auth: AuthService,
    private router: Router,
    private courseService: CourseService,
    private materialService: MaterialService,
    private enrollmentService: EnrollmentService,
    private notify: NotificationService,
    private progress: ProgressService
  ) {}

  ngOnInit() {
    this.courseService.getAll().subscribe((list) => (this.courses = list));
    this.materialService.getAll().subscribe((list) => (this.materials = list));
    this.enrollmentService.getAll().subscribe((list) => (this.enrollments = list));
  }

  /** student: the courses he is enrolled in, instructor: own courses, admin: all courses */
  get myCourses(): Course[] {
    if (this.user.role === 'student') {
      const ids = this.enrollments.filter((e) => e.studentId === this.user.id).map((e) => e.courseId);
      return this.courses.filter((c) => ids.includes(c.id!));
    }
    if (this.user.role === 'instructor') return this.courses.filter((c) => c.instructorId === this.user.id);
    return this.courses;
  }

  get filtered(): Course[] {
    const term = this.search.toLowerCase().trim();
    return this.myCourses.filter((c) => (c.title + ' ' + c.instructorName).toLowerCase().includes(term));
  }

  materialsOf(course: Course): Material[] {
    return this.materials.filter((m) => m.courseId === course.id);
  }

  completion(course: Course): number {
    const enrollment = this.enrollments.find((e) => e.courseId === course.id && e.studentId === this.user.id);
    return this.progress.completion(this.materialsOf(course), enrollment);
  }

  open(course: Course) {
    this.router.navigate(['/courses', course.id]);
  }

  toggleArchive(course: Course) {
    course.status = course.status === 'active' ? 'archived' : 'active';
    this.courseService.update(course).subscribe(() => {
      this.notify.show(course.status === 'archived' ? 'Course archived' : 'Course restored');
    });
  }
}
