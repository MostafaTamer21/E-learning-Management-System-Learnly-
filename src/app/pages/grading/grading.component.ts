import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Assignment, Course, Submission } from '../../models';
import { AssignmentService } from '../../services/assignment.service';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { NotificationService } from '../../services/notification.service';
import { SubmissionService } from '../../services/submission.service';

@Component({
  selector: 'app-grading',
  templateUrl: './grading.component.html',
  standalone: false,
})
export class GradingComponent implements OnInit {
  user = this.auth.user.value!;
  courses: Course[] = [];
  assignments: Assignment[] = [];
  submissions: Submission[] = [];
  onlyPending = true;
  selected: Submission | null = null;
  gradeForm!: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private auth: AuthService,
    private courseService: CourseService,
    private assignmentService: AssignmentService,
    private submissionService: SubmissionService,
    private notify: NotificationService
  ) {}

  ngOnInit() {
    this.courseService.getAll().subscribe((list) => (this.courses = list.filter((c) => c.instructorId === this.user.id)));
    this.assignmentService.getAll().subscribe((list) => (this.assignments = list));
    this.submissionService.getAll().subscribe((list) => (this.submissions = list));
  }

  /** submissions of the courses of this instructor */
  get list(): Submission[] {
    const ids = this.courses.map((c) => c.id);
    return this.submissions.filter((s) => ids.includes(s.courseId) && (!this.onlyPending || s.score === undefined));
  }

  assignmentOf(s: Submission): Assignment | undefined {
    return this.assignments.find((a) => a.id === s.assignmentId);
  }

  courseTitle(s: Submission): string {
    return this.courses.find((c) => c.id === s.courseId)?.title || '';
  }

  select(s: Submission) {
    this.selected = s;
    const max = this.assignmentOf(s)?.maxPoints || 100;
    this.gradeForm = this.formBuilder.group({
      score: [s.score ?? 0, [Validators.required, Validators.min(0), Validators.max(max)]],
      feedback: [s.feedback || '', Validators.maxLength(200)],
    });
  }

  save() {
    const s = this.selected!;
    s.score = Number(this.gradeForm.value.score);
    s.feedback = this.gradeForm.value.feedback.trim();
    this.submissionService.update(s).subscribe(() => {
      this.selected = null;
      this.notify.show('Grade saved');
    });
  }
}
