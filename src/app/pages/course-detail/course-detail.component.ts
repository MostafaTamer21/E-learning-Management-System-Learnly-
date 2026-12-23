import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Assignment, Course, Enrollment, Material, Submission } from '../../models';
import { AssignmentService } from '../../services/assignment.service';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';
import { MaterialService } from '../../services/material.service';
import { NotificationService } from '../../services/notification.service';
import { ProgressService } from '../../services/progress.service';
import { SubmissionService } from '../../services/submission.service';

@Component({
  selector: 'app-course-detail',
  templateUrl: './course-detail.component.html',
  standalone: false,
})
export class CourseDetailComponent implements OnInit {
  user = this.auth.user.value!;
  id = '';
  courses: Course[] = [];
  materials: Material[] = [];
  enrollments: Enrollment[] = [];
  assignments: Assignment[] = [];
  submissions: Submission[] = [];
  loaded = false;
  today = new Date().toISOString().slice(0, 10);

  openAssignmentId = ''; // the assignment whose answer box is open
  answerForm!: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private formBuilder: FormBuilder,
    private auth: AuthService,
    private courseService: CourseService,
    private materialService: MaterialService,
    private enrollmentService: EnrollmentService,
    private assignmentService: AssignmentService,
    private submissionService: SubmissionService,
    private notify: NotificationService,
    public progress: ProgressService
  ) {}

  ngOnInit() {
    // the id comes from the route parameter :id (Lab 7)
    this.route.params.subscribe((params) => (this.id = params['id']));
    this.courseService.getAll().subscribe((list) => {
      this.courses = list;
      this.loaded = true;
    });
    this.materialService.getAll().subscribe((list) => (this.materials = list));
    this.enrollmentService.getAll().subscribe((list) => (this.enrollments = list));
    this.assignmentService.getAll().subscribe((list) => (this.assignments = list));
    this.submissionService.getAll().subscribe((list) => (this.submissions = list));
  }

  get isStudent(): boolean { return this.user.role === 'student'; }
  get course(): Course | undefined { return this.courses.find((c) => c.id === this.id); }
  get courseMaterials(): Material[] { return this.materials.filter((m) => m.courseId === this.id); }
  get courseAssignments(): Assignment[] { return this.assignments.filter((a) => a.courseId === this.id); }
  get enrollment(): Enrollment | undefined {
    return this.enrollments.find((e) => e.courseId === this.id && e.studentId === this.user.id);
  }
  get percent(): number { return this.progress.completion(this.courseMaterials, this.enrollment); }

  get allowed(): boolean {
    const course = this.course;
    if (!course) return false;
    if (this.user.role === 'admin') return true;
    if (this.user.role === 'instructor') return course.instructorId === this.user.id;
    return !!this.enrollment;
  }

  isDone(m: Material): boolean {
    return (this.enrollment?.completed || []).includes(m.id!);
  }

  /** the student ticks / unticks a material, the enrollment is saved with a PUT request */
  toggleDone(m: Material) {
    const enrollment = this.enrollment;
    if (!enrollment) return;
    const done = enrollment.completed || [];
    enrollment.completed = done.includes(m.id!) ? done.filter((x) => x !== m.id) : [...done, m.id!];
    this.enrollmentService.update(enrollment).subscribe();
  }

  submissionOf(a: Assignment): Submission | undefined {
    return this.submissions.find((s) => s.assignmentId === a.id && s.studentId === this.user.id);
  }

  /** none = not submitted, submitted = waiting for the grade, graded = has a score */
  statusOf(a: Assignment): string {
    const submission = this.submissionOf(a);
    if (!submission) return 'none';
    return submission.score === undefined ? 'submitted' : 'graded';
  }

  scoreOf(a: Assignment): number | undefined {
    return this.submissionOf(a)?.score;
  }

  openAnswer(a: Assignment) {
    this.openAssignmentId = this.openAssignmentId === a.id ? '' : a.id!;
    this.answerForm = this.formBuilder.group({ answer: ['', [Validators.required, Validators.minLength(10)]] });
  }

  send(a: Assignment) {
    const submission: Submission = {
      assignmentId: a.id!,
      courseId: a.courseId,
      studentId: this.user.id!,
      studentName: this.user.name,
      answer: this.answerForm.value.answer.trim(),
    };
    this.submissionService.add(submission).subscribe((res) => {
      submission.id = res.name; // Firebase returns the generated id
      this.submissions.push(submission);
      this.openAssignmentId = '';
      this.notify.show('Assignment submitted');
    });
  }
}
