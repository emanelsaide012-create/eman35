class Student {
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // حارس الأمان: يتحقق من أن القيمة رقم بين 0 و 100
  static #validate(value, label) {
    if (value === "" || value === null || value === undefined || isNaN(Number(value))) {
      throw new Error(`الرجاء إدخال قيمة صحيحة في حقل ${label}.`);
    }
    const num = Number(value);
    if (num < 0 || num > 100) {
      throw new Error(`${label} يجب أن تكون بين 0 و 100.`);
    }
    return num;
  }

  get name() { return this._name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("الرجاء إدخال اسم الطالب.");
    }
    this._name = value.trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(v) { this.#grade1 = Student.#validate(v, "درجة المادة الأولى"); }

  get grade2() { return this.#grade2; }
  set grade2(v) { this.#grade2 = Student.#validate(v, "درجة المادة الثانية"); }

  get grade3() { return this.#grade3; }
  set grade3(v) { this.#grade3 = Student.#validate(v, "درجة المادة الثالثة"); }

  get attendance() { return this.#attendance; }
  set attendance(v) { this.#attendance = Student.#validate(v, "نسبة الحضور"); }

  getAverage() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderStudents() {
  studentsBox.innerHTML = studentsList
    .map((s) => `<div class="student-item">${escapeHTML(s.name)} — المتوسط: ${s.getAverage().toFixed(1)}</div>`)
    .join("");
}

addBtn.onclick = function () {
  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );
    studentsList.push(student);
    renderStudents();

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";

    errorBox.textContent = "";
    errorBox.classList.add("d-none");
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.classList.remove("d-none");
  }
};

mercyBtn.onclick = function () {
  // Filter: المتوسط بين 40 و 49
  const struggling = studentsList.filter((s) => {
    const avg = s.getAverage();
    return avg >= 40 && avg < 50;
  });

  // Map: إضافة 5 درجات رأفة
  const adjusted = struggling.map((s) => ({
    name: s.name,
    newAverage: s.getAverage() + 5,
  }));

  // Reduce: مجموع المتوسطات الجديدة
  const total = adjusted.reduce((sum, s) => sum + s.newAverage, 0);
  const overall = adjusted.length > 0 ? total / adjusted.length : 0;

  if (adjusted.length === 0) {
    reportBox.innerHTML = `<div class="alert alert-info mb-0">لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49).</div>`;
    return;
  }

  reportBox.innerHTML = `
    <p>عدد الطلاب المتعثرين: <strong>${adjusted.length}</strong></p>
    <p>الأسماء: ${adjusted.map((s) => `<span class="report-name">${escapeHTML(s.name)} (${s.newAverage.toFixed(1)})</span>`).join("")}</p>
    <p class="mb-0">المتوسط العام بعد الرأفة: <strong>${overall.toFixed(2)}</strong></p>
  `;
};