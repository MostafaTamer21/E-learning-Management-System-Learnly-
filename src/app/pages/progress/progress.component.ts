import { Component, OnInit } from '@angular/core';
import { Assignment, Course, Enrollment, Material, Submission, User } from '../../models';
import { AssignmentService } from '../../services/assignment.service';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';
import { MaterialService } from '../../services/material.service';
import { ProgressService } from '../../services/progress.service';
import { SubmissionService } from '../../services/submission.service';
import { UserService } from '../../services/user.service';

/** The instructor monitors the progress of the students of his courses. */
@Component({
  selector: 'app-progress',
  templateUrl: './progress.component.html',
  standalone: false,
})
export class ProgressComponent implements OnInit {
  user = this.auth.user.value!;
  users: User[] = [];
  courses: Course[] = [];
  enrollments: Enrollment[] = [];
  materials: Material[] = [];
  assignments: Assignment[] = [];
  submissions: Submission[] = [];
  courseId = ''; // '' = all my courses

  constructor(
    private auth: AuthService,
    private userService: UserService,
    private courseService: CourseService,
    private enrollmentService: EnrollmentService,
    private materialService: MaterialService,
    private assignmentService: AssignmentService,
    private submissionService: SubmissionService,
    public progress: ProgressService
  ) {}

  ngOnInit() {
    this.userService.getAll().subscribe((list) => (this.users = list));
    this.courseService.getAll().subscribe((list) => (this.courses = list.filter((c) => c.instructorId === this.user.id)));
    this.enrollmentService.getAll().subscribe((list) => (this.enrollments = list));
    this.materialService.getAll().subscribe((list) => (this.materials = list));
    this.assignmentService.getAll().subscribe((list) => (this.assignments = list));
    this.submissionService.getAll().subscribe((list) => (this.submissions = list));
  }

  get rows() {
    const ids = this.courses.map((c) => c.id);
    return this.enrollments
      .filter((e) => ids.includes(e.courseId) && (!this.courseId || e.courseId === this.courseId))
      .map((e) => {
        const subs = this.submissions.filter((s) => s.courseId === e.courseId && s.studentId === e.studentId);
        const courseAssignments = this.assignments.filter((a) => a.courseId === e.courseId);
        return {
          student: this.users.find((u) => u.id === e.studentId)?.name || 'Unknown',
          course: this.courses.find((c) => c.id === e.courseId)?.title || '',
          completion: this.progress.completion(this.materials.filter((m) => m.courseId === e.courseId), e),
          submitted: subs.length + ' / ' + courseAssignments.length,
          average: this.progress.average(subs, this.assignments),
        };
      });
  }
}
