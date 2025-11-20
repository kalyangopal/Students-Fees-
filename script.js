let studentCount = 0;

/* Load saved data on page load */
window.onload = function () {
    let data = JSON.parse(localStorage.getItem("studentData")) || [];
    const table = document.querySelector("#studentTable tbody");

    data.forEach((row, index) => {
        row[0] = index + 1;
        table.insertAdjacentHTML("beforeend", generateTableRowHTML(row));
    });

    studentCount = data.length;
};

function val(id) {
    return document.getElementById(id).value.trim();
}

function num(id) {
    return Number(document.getElementById(id).value) || 0;
}

/* Auto-calculate total & balance */
[
    "courseFees",
    "Payment1", "Payment2", "Payment3",
    "Payment4", "Payment5", "Payment6"
].forEach(id => {
    document.getElementById(id)?.addEventListener("input", calculateFees);
});

function calculateFees() {
    let courseFees = num("courseFees");

    let totalPayments =
        num("Payment1") +
        num("Payment2") +
        num("Payment3") +
        num("Payment4") +
        num("Payment5") +
        num("Payment6");

    // Total Fees = All payments
    document.getElementById("totalFees").value = totalPayments;

    // Balance = Course Fees – Total Fees
    let balance = courseFees - totalPayments;
    document.getElementById("balanceFees").value = Math.max(balance, 0);
}

/* Add student row */
function addStudent(event) {
    event.preventDefault();

    const name = val("name");
    const courses = val("courses");
    const courseFees = num("courseFees");
    const mobileNumber = val("mobileNumber");
    const joiningDate = val("joiningDate");

    const p1 = num("Payment1");
    const p2 = num("Payment2");
    const p3 = num("Payment3");
    const p4 = num("Payment4");
    const p5 = num("Payment5");
    const p6 = num("Payment6");

    const totalFees = num("totalFees");
    const balanceFees = num("balanceFees");
    const comments = val("comments");

    if (!name || !courses || !mobileNumber || !joiningDate || !comments) {
        alert("⚠ Please fill all required fields!");
        return;
    }

    studentCount++;

    let status = balanceFees === 0 ? "Completed" : "Not Completed";

    const rowData = [
        studentCount, name, courses, courseFees, mobileNumber,
        joiningDate, p1, p2, p3, p4, p5, p6,
        totalFees, balanceFees, status, comments
    ];

    const table = document.querySelector("#studentTable tbody");
    table.insertAdjacentHTML("beforeend", generateTableRowHTML(rowData));

    saveToLocalStorage();
    document.querySelector("form").reset();
    document.getElementById("balanceFees").value = "";
    document.getElementById("totalFees").value = "";
}

/* Delete row */
function deleteRow(button) {
    button.closest("tr").remove();
    reindexTable();
    saveToLocalStorage();
}

function reindexTable() {
    const rows = document.querySelectorAll("#studentTable tbody tr");
    rows.forEach((tr, index) => {
        tr.children[0].innerText = index + 1;
    });
    studentCount = rows.length;
}

/* Save to local storage */
function saveToLocalStorage() {
    let rows = [];
    document.querySelectorAll("#studentTable tbody tr").forEach(tr => {
        let cells = [...tr.children].slice(0, 16).map(td => td.innerText);
        rows.push(cells);
    });

    localStorage.setItem("studentData", JSON.stringify(rows));
}

/* Export to Excel */
function exportToExcel() {
    let data = JSON.parse(localStorage.getItem("studentData")) || [];

    if (data.length === 0) {
        alert("No data to export!");
        return;
    }

    let worksheet = XLSX.utils.aoa_to_sheet([
        ["Sl No.", "Name", "Courses", "Course Fees", "Mobile Number",
         "Joining Date", "Payment-1", "Payment-2", "Payment-3", "Payment-4",
         "Payment-5", "Payment-6", "Total Fees", "Balance Fees",
         "Status", "Comments"],
        ...data
    ]);

    let workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

    XLSX.writeFile(workbook, "Student_Details.xlsx");
}

/* Generate table row */
function generateTableRowHTML(row) {
    return `
    <tr class="border-b">
        ${row.map(col => `<td class="py-2 px-3">${col}</td>`).join("")}
        <td class="py-2 px-3">
            <button class="bg-red-500 text-white px-3 py-1 rounded" onclick="deleteRow(this)">Delete</button>
        </td>
    </tr>`;
}
