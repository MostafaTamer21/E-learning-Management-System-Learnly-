import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Assignment, Course, Enrollment, Material, Submission, User } from '../../models';
import { AssignmentService } from '../../services/assignment.service';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';
import { MaterialService } from '../../services/material.service';
import { NotificationService } from '../../services/notification.service';
import { ProgressService } from '../../services/progress.service';
import { SubmissionService } from '../../services/submission.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  standalone: false,
})
export class DashboardComponent implements OnInit {
  user = this.auth.user.value!;
  today = new Date();
  users: User[] = [];
  courses: Course[] = [];
  enrollments: Enrollment[] = [];
  materials: Material[] = [];
  assignments: Assignment[] = [];
  submissions: Submission[] = [];

  constructor(
    private auth: AuthService,
    private router: Router,
    private userService: UserService,
    private courseService: CourseService,
    private enrollmentService: EnrollmentService,
    private materialService: MaterialService,
    private assignmentService: AssignmentService,
    private submissionService: SubmissionService,
    private notify: NotificationService,
    public progress: ProgressService
  ) {}

  ngOnInit() {
    this.userService.getAll().subscribe((list) => (this.users = list));
    this.courseService.getAll().subscribe((list) => (this.courses = list));
    this.enrollmentService.getAll().subscribe((list) => (this.enrollments = list));
    this.materialService.getAll().subscribe((list) => (this.materials = list));
    this.assignmentService.getAll().subscribe((list) => (this.assignments = list));
    this.submissionService.getAll().subscribe((list) => (this.submissions = list));
  }

  // ---------- student ----------
  get myCourses(): Course[] {
    const ids = this.enrollments.filter((e) => e.studentId === this.user.id).map((e) => e.courseId);
    return this.courses.filter((c) => ids.includes(c.id!) && c.status === 'active');
  }

  completion(course: Course): number {
    const enrollment = this.enrollments.find((e) => e.courseId === course.id && e.studentId === this.user.id);
    return this.progress.completion(this.materials.filter((m) => m.courseId === course.id), enrollment);
  }

  /** assignments of my courses that I did not submit yet */
  get todo(): Assignment[] {
    const ids = this.myCourses.map((c) => c.id);
    return this.assignments.filter(
      (a) => ids.includes(a.courseId) && !this.submissions.some((s) => s.assignmentId === a.id && s.studentId === this.user.id)
    );
  }

  // ---------- instructor ----------
  get teaching(): Course[] {
    return this.courses.filter((c) => c.instructorId === this.user.id);
  }

  get toGrade(): Submission[] {
    const ids = this.teaching.map((c) => c.id);
    return this.submissions.filter((s) => ids.includes(s.courseId) && s.score === undefined);
  }

  // ---------- admin ----------
  get pending(): User[] {
    return this.users.filter((u) => u.status === 'pending');
  }

  approve(u: User) {
    u.status = 'active';
    this.userService.update(u).subscribe(() => this.notify.show('Account approved'));
  }

  // ---------- numbers shown in the cards ----------
  get stats() {
    if (this.user.role === 'student') {
      const graded = this.submissions.filter((s) => s.studentId === this.user.id && s.score !== undefined).length;
      return [
        { label: 'My courses', value: this.myCourses.length, icon: 'menu_book' },
        { label: 'Assignments to do', value: this.todo.length, icon: 'pending_actions' },
        { label: 'Graded work', value: graded, icon: 'grade' },
      ];
    }
    if (this.user.role === 'instructor') {
      const ids = this.teaching.map((c) => c.id);
      return [
        { label: 'My courses', value: this.teaching.length, icon: 'menu_book' },
        { label: 'Enrolled students', value: this.enrollments.filter((e) => ids.includes(e.courseId)).length, icon: 'groups' },
        { label: 'To grade', value: this.toGrade.length, icon: 'rate_review' },
      ];
    }
    return [
      { label: 'Users', value: this.users.length, icon: 'groups' },
      { label: 'Pending approvals', value: this.pending.length, icon: 'hourglass_empty' },
      { label: 'Active courses', value: this.courses.filter((c) => c.status === 'active').length, icon: 'menu_book' },
      { label: 'Enrollments', value: this.enrollments.length, icon: 'link' },
    ];
  }

  courseTitle(id: string): string {
    return this.courses.find((c) => c.id === id)?.title || '';
  }

  open(id: string) {
    this.router.navigate(['/courses', id]);
  }
}
