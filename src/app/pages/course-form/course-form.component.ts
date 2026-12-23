import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Course, Material, User } from '../../models';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { MaterialService } from '../../services/material.service';
import { NotificationService } from '../../services/notification.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-course-form',
  templateUrl: './course-form.component.html',
  standalone: false,
})
export class CourseFormComponent implements OnInit {
  user = this.auth.user.value!;
  courseId = ''; // empty = new course
  instructors: User[] = [];
  materials: Material[] = [];
  deletingId = ''; // the material waiting for the delete confirmation
  form!: FormGroup;
  materialForm!: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService,
    private courseService: CourseService,
    private materialService: MaterialService,
    private userService: UserService,
    private notify: NotificationService
  ) {}

  ngOnInit() {
    this.route.params.subscribe((params) => (this.courseId = params['id'] || ''));
    this.buildMaterialForm();
    this.materialService.getAll().subscribe((list) => (this.materials = list));
    if (this.user.role === 'admin') {
      this.userService.getAll().subscribe((list) => {
        this.instructors = list.filter((u) => u.role === 'instructor' && u.status === 'active');
      });
    }

    if (!this.courseId) {
      this.buildForm();
      return;
    }
    this.courseService.getAll().subscribe((list) => {
      const course = list.find((c) => c.id === this.courseId);
      if (!course || (this.user.role === 'instructor' && course.instructorId !== this.user.id)) {
        this.router.navigate(['/courses']);
      } else {
        this.buildForm(course); // the form is created with the values of the course
      }
    });
  }

  get courseMaterials(): Material[] {
    return this.materials.filter((m) => m.courseId === this.courseId);
  }

  buildForm(course?: Course) {
    this.form = this.formBuilder.group({
      title: [course?.title || '', [Validators.required, Validators.minLength(5)]],
      description: [course?.description || '', [Validators.required, Validators.minLength(20), Validators.maxLength(400)]],
      instructorId: [course?.instructorId || '', this.user.role === 'admin' ? Validators.required : []],
      status: [course?.status || 'active', Validators.required],
    });
  }

  buildMaterialForm() {
    this.materialForm = this.formBuilder.group({
      title: ['', Validators.required],
      url: ['', [Validators.required, Validators.pattern('https?://.+')]],
    });
  }

  save() {
    const v = this.form.value;
    const admin = this.user.role === 'admin';
    const course: Course = {
      title: v.title.trim(),
      description: v.description.trim(),
      instructorId: admin ? v.instructorId : this.user.id!,
      instructorName: admin ? this.instructors.find((i) => i.id === v.instructorId)?.name || '' : this.user.name,
      status: v.status,
    };
    if (this.courseId) {
      this.courseService.update({ ...course, id: this.courseId }).subscribe(() => {
        this.notify.show('Course updated');
        this.router.navigate(['/courses']);
      });
    } else {
      this.courseService.add(course).subscribe((res) => {
        this.notify.show('Course created. Now add its materials.');
        this.router.navigate(['/courses', res.name, 'edit']);
      });
    }
  }

  addMaterial() {
    const material: Material = { courseId: this.courseId, title: this.materialForm.value.title.trim(), url: this.materialForm.value.url.trim() };
    this.materialService.add(material).subscribe((res) => {
      material.id = res.name;
      this.materials.push(material);
      this.buildMaterialForm();
      this.notify.show('Material added');
    });
  }

  removeMaterial(m: Material) {
    this.materialService.remove(m.id!).subscribe(() => {
      this.materials = this.materials.filter((x) => x.id !== m.id);
      this.deletingId = '';
      this.notify.show('Material deleted');
    });
  }
}
