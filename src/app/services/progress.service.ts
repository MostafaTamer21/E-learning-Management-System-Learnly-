import { Injectable } from '@angular/core';
import { Assignment, Enrollment, Material, Submission } from '../models';

/** Small calculations used by several pages (progress and grades). */
@Injectable({ providedIn: 'root' })
export class ProgressService {
  /** % of the materials of a course that the student finished */
  completion(materials: Material[], enrollment?: Enrollment): number {
    if (!materials.length || !enrollment) return 0;
    const done = materials.filter((m) => (enrollment.completed || []).includes(m.id!)).length;
    return Math.round((done / materials.length) * 100);
  }

  /** score of a submission as a percentage (null if it is not graded yet) */
  percent(submission: Submission, assignment?: Assignment): number | null {
    if (submission.score === undefined) return null;
    return Math.round((submission.score / (assignment?.maxPoints || 100)) * 100);
  }

  /** average of the graded submissions (null if there is none) */
  average(submissions: Submission[], assignments: Assignment[]): number | null {
    const list = submissions
      .map((s) => this.percent(s, assignments.find((a) => a.id === s.assignmentId)))
      .filter((p) => p !== null) as number[];
    return list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : null;
  }

  letter(percent: number | null): string {
    if (percent === null) return '–';
    if (percent >= 90) return 'A';
    if (percent >= 80) return 'B';
    if (percent >= 70) return 'C';
    if (percent >= 60) return 'D';
    return 'F';
  }
}
