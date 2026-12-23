import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Assignment, Course } from '../../models';
import { AssignmentService } from '../../services/assignment.service';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-assignments',
  templateUrl: './assignments.component.html',
  standalone: false,
})
export class AssignmentsComponent implements OnInit {
  user = this.auth.user.value!;
  courses: Course[] = [];
  assignments: Assignment[] = [];
  selectedCourseId = '';
  deletingId = ''; // the assignment waiting for the delete confirmation
  form!: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private auth: AuthService,
    private courseService: CourseService,
    private assignmentService: AssignmentService,
    private notify: NotificationService
  ) {}

  ngOnInit() {
    this.buildForm();
    this.courseService.getAll().subscribe((list) => {
      this.courses = list.filter((c) => c.instructorId === this.user.id);
      this.selectedCourseId = this.courses.length ? this.courses[0].id! : '';
    });
    this.assignmentService.getAll().subscribe((list) => (this.assignments = list));
  }

  buildForm() {
    this.form = this.formBuilder.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      dueDate: ['', Validators.required],
      maxPoints: [100, [Validators.required, Validators.min(1), Validators.max(1000)]],
    });
  }

  get courseAssignments(): Assignment[] {
    return this.assignments.filter((a) => a.courseId === this.selectedCourseId);
  }

  add() {
    const v = this.form.value;
    const assignment: Assignment = {
      courseId: this.selectedCourseId, title: v.title.trim(), description: v.description.trim(),
      dueDate: v.dueDate, maxPoints: Number(v.maxPoints),
    };
    this.assignmentService.add(assignment).subscribe((res) => {
      assignment.id = res.name;
      this.assignments.push(assignment);
      this.buildForm();
      this.notify.show('Assignment created');
    });
  }

  remove(a: Assignment) {
    this.assignmentService.remove(a.id!).subscribe(() => {
      this.assignments = this.assignments.filter((x) => x.id !== a.id);
      this.deletingId = '';
      this.notify.show('Assignment deleted');
    });
  }
}
