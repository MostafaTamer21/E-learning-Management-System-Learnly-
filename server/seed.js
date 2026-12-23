// Demo data used the first time the database file (server/db.json) is created.
module.exports = function seed() {
  const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  return {
    users: {
      u_admin:  { name: 'Admin User',     email: 'admin@learnly.com',  password: 'admin123', role: 'admin',      status: 'active' },
      u_sara:   { name: 'Sara Ahmed',     email: 'sara@learnly.com',   password: 'pass1234', role: 'instructor', status: 'active' },
      u_khaled: { name: 'Khaled Mansour', email: 'khaled@learnly.com', password: 'pass1234', role: 'instructor', status: 'active' },
      u_nour:   { name: 'Nour Hassan',    email: 'nour@learnly.com',   password: 'pass1234', role: 'instructor', status: 'pending' },
      u_omar:   { name: 'Omar Ali',       email: 'omar@learnly.com',   password: 'pass1234', role: 'student',    status: 'active' },
      u_laila:  { name: 'Laila Samir',    email: 'laila@learnly.com',  password: 'pass1234', role: 'student',    status: 'active' },
      u_mona:   { name: 'Mona Khaled',    email: 'mona@learnly.com',   password: 'pass1234', role: 'student',    status: 'pending' },
    },
    courses: {
      c_angular: { title: 'Angular Web Development', instructorId: 'u_sara', instructorName: 'Sara Ahmed', status: 'active',
        description: 'Build single page applications with Angular: components, directives, pipes, services, routing and forms.' },
      c_hci: { title: 'Human Computer Interaction', instructorId: 'u_sara', instructorName: 'Sara Ahmed', status: 'active',
        description: 'Principles of usable interfaces: user research, wireframing, prototyping and evaluation.' },
      c_db: { title: 'Database Systems', instructorId: 'u_khaled', instructorName: 'Khaled Mansour', status: 'active',
        description: 'Relational modelling, SQL, normalization and an introduction to NoSQL databases.' },
      c_old: { title: 'Introduction to Programming', instructorId: 'u_khaled', instructorName: 'Khaled Mansour', status: 'archived',
        description: 'A gentle introduction to programming concepts. This course is archived.' },
    },
    materials: {
      m1: { courseId: 'c_angular', title: 'Lecture 1 - Introduction to Angular', url: 'https://angular.dev/overview' },
      m2: { courseId: 'c_angular', title: 'Components and data binding', url: 'https://angular.dev/guide/templates' },
      m3: { courseId: 'c_angular', title: 'Reactive forms', url: 'https://angular.dev/guide/forms/reactive-forms' },
      m4: { courseId: 'c_hci', title: "Nielsen's 10 usability heuristics", url: 'https://www.nngroup.com/articles/ten-usability-heuristics/' },
      m5: { courseId: 'c_hci', title: 'Prototyping basics', url: 'https://www.figma.com/resource-library/what-is-prototyping/' },
      m6: { courseId: 'c_db', title: 'SQL tutorial', url: 'https://www.w3schools.com/sql/' },
    },
    enrollments: {
      e1: { courseId: 'c_angular', studentId: 'u_omar',  completed: ['m1'] },
      e2: { courseId: 'c_hci',     studentId: 'u_omar',  completed: [] },
      e3: { courseId: 'c_angular', studentId: 'u_laila', completed: ['m1', 'm2', 'm3'] },
      e4: { courseId: 'c_db',      studentId: 'u_laila', completed: [] },
    },
    assignments: {
      a_todo:  { courseId: 'c_angular', title: 'Todo List App', description: 'Explain how you would build a Todo list using @if, @for, ngClass and ngStyle.', dueDate: day(10), maxPoints: 100 },
      a_forms: { courseId: 'c_angular', title: 'Reactive Forms Report', description: 'Describe the validators you used in the registration form and why.', dueDate: day(17), maxPoints: 50 },
      a_wire:  { courseId: 'c_hci', title: 'Wireframe Report', description: 'Describe the wireframes of the Learnly learning platform and justify your design decisions.', dueDate: day(7), maxPoints: 50 },
      a_er:    { courseId: 'c_db', title: 'ER Diagram', description: 'Design an ER diagram for a library system and explain the relationships.', dueDate: day(14), maxPoints: 100 },
    },
    submissions: {
      s1: { assignmentId: 'a_todo', courseId: 'c_angular', studentId: 'u_omar', studentName: 'Omar Ali', answer: 'I keep the tasks in an array. @for renders every task, @if shows an empty message, ngClass marks finished tasks.' },
      s2: { assignmentId: 'a_todo', courseId: 'c_angular', studentId: 'u_laila', studentName: 'Laila Samir', answer: 'The component holds a tasks array; the template uses @for with track, ngClass for the done state and ngStyle for priority colours.', score: 88, feedback: 'Great explanation.' },
    },
  };
};
