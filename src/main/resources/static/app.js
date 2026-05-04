const students = [];
let nextId = 1;
let selectedStudentId = null;

const form = document.getElementById("student-form");
const nameInput = document.getElementById("name");
const gradeInput = document.getElementById("grade");
const formMessage = document.getElementById("form-message");
const summary = document.getElementById("summary");
const searchInput = document.getElementById("search-input");
const tableBody = document.getElementById("student-table-body");
const listEmpty = document.getElementById("list-empty");
const selectedStudentBox = document.getElementById("selected-student");
const approvedList = document.getElementById("approved-list");
const averageButton = document.getElementById("average-btn");
const topButton = document.getElementById("top-btn");
const approvedButton = document.getElementById("approved-btn");

form.addEventListener("submit", handleRegister);
searchInput.addEventListener("input", () => {
    renderStudents(searchInput.value);
});
tableBody.addEventListener("click", handleRowSelection);
tableBody.addEventListener("keydown", handleKeyboardSelection);
averageButton.addEventListener("click", showAverage);
topButton.addEventListener("click", showTopStudent);
approvedButton.addEventListener("click", showApprovedStudents);

renderStudents("");
renderApprovedList([]);

function handleRegister(event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const grade = Number(gradeInput.value);

    if (!name) {
        setFormMessage("Ingresa un nombre.", "error");
        nameInput.focus();
        return;
    }

    if (!Number.isFinite(grade) || grade < 0 || grade > 5) {
        setFormMessage("La nota debe estar entre 0.0 y 5.0.", "error");
        gradeInput.focus();
        return;
    }

    const student = {
        id: nextId++,
        name,
        grade
    };

    students.push(student);
    selectedStudentId = student.id;

    form.reset();
    nameInput.focus();

    renderStudents(searchInput.value);
    renderSelectedStudent(student);
    renderApprovedList(getApprovedStudents());
    setSummary(`Se registro a ${student.name} con nota ${student.grade.toFixed(1)}.`);
    setFormMessage("Estudiante registrado correctamente.", "success");
}

function handleRowSelection(event) {
    const row = event.target.closest("tr[data-id]");
    if (!row) {
        return;
    }

    selectStudent(Number(row.dataset.id));
}

function handleKeyboardSelection(event) {
    if (event.key !== "Enter" && event.key !== " ") {
        return;
    }

    const row = event.target.closest("tr[data-id]");
    if (!row) {
        return;
    }

    event.preventDefault();
    selectStudent(Number(row.dataset.id));
}

function selectStudent(id) {
    const student = students.find((item) => item.id === id);
    if (!student) {
        return;
    }

    selectedStudentId = id;
    renderStudents(searchInput.value);
    renderSelectedStudent(student);
    setSummary(`Seleccionaste a ${student.name} con nota ${student.grade.toFixed(1)}.`);
}

function showAverage() {
    if (students.length === 0) {
        setSummary("No hay estudiantes para calcular el promedio.");
        return;
    }

    const total = students.reduce((sum, student) => sum + student.grade, 0);
    const average = total / students.length;
    setSummary(`El promedio general es ${average.toFixed(2)}.`);
}

function showTopStudent() {
    if (students.length === 0) {
        setSummary("No hay estudiantes registrados.");
        return;
    }

    const topStudent = students.reduce((best, current) => {
        return current.grade > best.grade ? current : best;
    });

    setSummary(`La mayor nota es de ${topStudent.name}: ${topStudent.grade.toFixed(1)}.`);
}

function showApprovedStudents() {
    const approvedStudents = getApprovedStudents();
    renderApprovedList(approvedStudents);

    if (approvedStudents.length === 0) {
        setSummary("No hay estudiantes aprobados.");
        return;
    }

    setSummary(`Hay ${approvedStudents.length} estudiante(s) aprobado(s) con nota mayor o igual a 3.0.`);
}

function getApprovedStudents() {
    return students.filter((student) => student.grade >= 3);
}

function renderStudents(filterText) {
    const filter = filterText.trim().toLowerCase();
    const visibleStudents = students.filter((student) => {
        return student.name.toLowerCase().includes(filter);
    });

    tableBody.replaceChildren();

    visibleStudents.forEach((student, index) => {
        const row = document.createElement("tr");
        row.dataset.id = String(student.id);
        row.tabIndex = 0;

        if (student.id === selectedStudentId) {
            row.classList.add("selected");
        }

        const numberCell = document.createElement("td");
        numberCell.textContent = String(index + 1);

        const nameCell = document.createElement("td");
        nameCell.textContent = student.name;

        const gradeCell = document.createElement("td");
        gradeCell.textContent = student.grade.toFixed(1);

        row.append(numberCell, nameCell, gradeCell);
        tableBody.appendChild(row);
    });

    listEmpty.hidden = visibleStudents.length > 0;
    listEmpty.textContent = students.length === 0
        ? "No hay estudiantes registrados."
        : "No se encontraron coincidencias.";
}

function renderSelectedStudent(student) {
    if (!student) {
        selectedStudentBox.textContent = "Selecciona un estudiante del listado.";
        return;
    }

    selectedStudentBox.textContent = `Nombre: ${student.name} | Nota final: ${student.grade.toFixed(1)}`;
}

function renderApprovedList(approvedStudents) {
    approvedList.replaceChildren();

    if (approvedStudents.length === 0) {
        const item = document.createElement("li");
        item.textContent = "No hay estudiantes aprobados.";
        approvedList.appendChild(item);
        return;
    }

    approvedStudents.forEach((student) => {
        const item = document.createElement("li");
        item.textContent = `${student.name} - ${student.grade.toFixed(1)}`;
        approvedList.appendChild(item);
    });
}

function setSummary(text) {
    summary.textContent = text;
}

function setFormMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = `message ${type}`;
}
