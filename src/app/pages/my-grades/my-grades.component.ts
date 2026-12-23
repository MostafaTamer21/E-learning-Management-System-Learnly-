import { Component, OnInit } from '@angular/core';
import { Assignment, Course, Enrollment, Material, Submission } from '../../models';
import { AssignmentService } from '../../services/assignment.service';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';
import { MaterialService } from '../../services/material.service';
import { ProgressService } from '../../services/progress.service';
import { SubmissionService } from '../../services/submission.service';

/** The student sees the completion status of the courses and the grades. */
@Component({
  selector: 'app-my-grades',
  templateUrl: './my-grades.component.html',
  standalone: false,
})
export class MyGradesComponent implements OnInit {
  user = this.auth.user.value!;
  courses: Course[] = [];
  enrollments: Enrollment[] = [];
  materials: Material[] = [];
  assignments: Assignment[] = [];
  submissions: Submission[] = [];

  constructor(
    private auth: AuthService,
    private courseService: CourseService,
    private enrollmentService: EnrollmentService,
    private materialService: MaterialService,
    private assignmentService: AssignmentService,
    private submissionService: SubmissionService,
    public progress: ProgressService
  ) {}

  ngOnInit() {
    this.courseService.getAll().subscribe((list) => (this.courses = list));
    this.enrollmentService.getAll().subscribe((list) => (this.enrollments = list.filter((e) => e.studentId === this.user.id)));
    this.materialService.getAll().subscribe((list) => (this.materials = list));
    this.assignmentService.getAll().subscribe((list) => (this.assignments = list));
    this.submissionService.getAll().subscribe((list) => (this.submissions = list.filter((s) => s.studentId === this.user.id)));
  }

  get courseRows() {
    return this.enrollments.map((e) => ({
      title: this.courses.find((c) => c.id === e.courseId)?.title || 'Unknown course',
      completion: this.progress.completion(this.materials.filter((m) => m.courseId === e.courseId), e),
    }));
  }

  get gradeRows() {
    return this.submissions.map((s) => {
      const a = this.assignments.find((x) => x.id === s.assignmentId);
      return {
        title: a?.title || 'Deleted assignment',
        course: this.courses.find((c) => c.id === s.courseId)?.title || '',
        score: s.score, max: a?.maxPoints || 100, feedback: s.feedback,
        percent: this.progress.percent(s, a),
      };
    });
  }

  get average(): number | null {
    return this.progress.average(this.submissions, this.assignments);
  }
}
