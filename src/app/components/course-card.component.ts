import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Course } from '../models';

/**
 * Course card. Uses @Input to receive data, @Output to tell the parent that "Open" was clicked
 * and <ng-content> so the parent can add its own buttons (Lab 4).
 */
@Component({
  selector: 'app-course-card',
  templateUrl: './course-card.component.html',
  standalone: false,
})
export class CourseCardComponent {
  @Input() course!: Course;
  @Input() progress: number | null = null; // % completed (students only)
  @Input() materialsCount = 0;
  @Output() opened = new EventEmitter<Course>();
}
