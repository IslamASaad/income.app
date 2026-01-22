let operations = JSON.parse(localStorage.getItem("operations")) || [];
let currentMonth = "";
let chart = null;
let editingId = null;

/* ===== عناصر ===== */
const amountInput = document.getElementById("amount");
const typeSelect = document.getElementById("typeSelect");
const subTypeSelect = document.getElementById("subTypeSelect");
const categorySelect = document.getElementById("categorySelect");
const notes = document.getElementById("notes");
const saveBtn = document.getElementById("saveBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

/* صفحات */
const mainPage = document.getElementById("mainPage");
const reportPage = document.getElementById("reportPage");
const operationsPage = document.getElementById("operationsPage");

/* ===== Toast ===== */
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2000);
}

/* ===== Dark Mode ===== */
const darkBtn = document.getElementById("darkModeBtn");
if (localStorage.getItem("dark") === "1") {
  document.body.classList.add("dark");
}

darkBtn.onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "dark",
    document.body.classList.contains("dark") ? "1" : "0"
  );
};

/* ===== تغيير نوع العملية ===== */
typeSelect.onchange = () => {
  subTypeSelect.innerHTML = "";
  categorySelect.innerHTML = "";
  subTypeSelect.classList.add("hidden");
  categorySelect.classList.add("hidden");

  if (typeSelect.value === "income") {
    subTypeSelect.classList.remove("hidden");
    subTypeSelect.innerHTML = `
      <option value="">نوع الدخل</option>
      <option value="مرتب شهري">مرتب شهري</option>
      <option value="دخل آخر">دخل آخر</option>
    `;
  }

  if (typeSelect.value === "expense") {
    subTypeSelect.classList.remove("hidden");
    subTypeSelect.innerHTML = `
      <option value="">نوع المصروف</option>
      <option value="personal">مصروف شخصي</option>
      <option value="car">مصروف سيارة</option>
    `;
  }
};

/* ===== تغيير نوع المصروف ===== */
subTypeSelect.onchange = () => {
  categorySelect.innerHTML = "";
  categorySelect.classList.add("hidden");

  if (typeSelect.value !== "expense") return;

  categorySelect.classList.remove("hidden");

  if (subTypeSelect.value === "personal") {
    categorySelect.innerHTML = `
      <option value="">تصنيف</option>
      <option>أكل</option>
      <option>لبس</option>
      <option>علاج</option>
      <option>تعليم</option>
      <option>خروجات وفسح</option>
      <option>أخرى</option>
    `;
  }

  if (subTypeSelect.value === "car") {
    categorySelect.innerHTML = `
      <option value="">تصنيف</option>
      <option>بنزين</option>
      <option>غيار زيت</option>
      <option>كاوتش</option>
      <option>عفشة</option>
      <option>سمكرة</option>
      <option>بوهيه</option>
      <option>سروجي</option>
      <option>كماليات</option>
      <option>بوجيهات</option>
      <option>سيور</option>
      <option>فلاتر</option>
      <option>صيانة</option>
      <option>أخرى</option>
    `;
  }
};

/* ===== حفظ / تعديل ===== */
saveBtn.onclick = () => {
  const amount = +amountInput.value;
  if (!amount || !typeSelect.value) {
    showToast("كمّل البيانات");
    return;
  }

  const d = new Date();
  const date = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

  const category =
    typeSelect.value === "income"
      ? subTypeSelect.value
      : categorySelect.value;

  if (editingId) {
    const op = operations.find(o => o.id === editingId);
    if (!op) return;

    op.amount = amount;
    op.type = typeSelect.value;
    op.category = category;
    op.notes = notes.value;

    showToast("تم تعديل العملية");
  } else {
    operations.push({
      id: Date.now(),
      amount,
      type: typeSelect.value,
      category,
      notes: notes.value,
      date,
      month
    });

    showToast("تم حفظ العملية");
  }

  localStorage.setItem("operations", JSON.stringify(operations));
  resetEditMode();
};

/* ===== إلغاء التعديل ===== */
cancelEditBtn.onclick = () => {
  resetEditMode();
  showToast("تم إلغاء التعديل");
};

/* ===== إعادة الوضع الطبيعي ===== */
function resetEditMode() {
  editingId = null;
  saveBtn.textContent = "حفظ";
  cancelEditBtn.classList.add("hidden");
  clearForm();
}

/* ===== تفريغ الفورم ===== */
function clearForm() {
  amountInput.value = "";
  notes.value = "";
  typeSelect.value = "";
  subTypeSelect.classList.add("hidden");
  categorySelect.classList.add("hidden");
}

/* ===== حذف ===== */
function deleteOperation(id) {
  operations = operations.filter(o => o.id !== id);
  localStorage.setItem("operations", JSON.stringify(operations));
  showToast("تم حذف العملية");
  renderOperations();
}

/* ===== تعديل ===== */
function editOperation(id) {
  const op = operations.find(o => o.id === id);
  if (!op) return;

  operationsPage.classList.add("hidden");
  mainPage.classList.remove("hidden");

  amountInput.value = op.amount;
  typeSelect.value = op.type;
  typeSelect.dispatchEvent(new Event("change"));

  setTimeout(() => {
    subTypeSelect.value = op.category || "";
  }, 50);

  notes.value = op.notes || "";
  editingId = id;

  saveBtn.textContent = "تحديث";
  cancelEditBtn.classList.remove("hidden");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ===== عرض عمليات الشهر ===== */
document.getElementById("showOperationsBtn").onclick = () => {
  currentMonth = document.getElementById("monthInput").value;
  if (!currentMonth) return;

  mainPage.classList.add("hidden");
  operationsPage.classList.remove("hidden");
  renderOperations();
};

function renderOperations() {
  const list = document.getElementById("operationsList");
  list.innerHTML = "";

  operations
    .filter(o => o.month === currentMonth)
    .forEach(o => {
      list.innerHTML += `
        <div class="operation ${o.type}">
          <div>
            <strong>${o.category}</strong><br>
            <small>${o.date}</small>
          </div>
          <div>
            <b>${o.amount} جنيه</b><br>
            <button onclick="editOperation(${o.id})">✏️</button>
            <button onclick="deleteOperation(${o.id})">🗑</button>
          </div>
        </div>
      `;
    });
}

/* ===== التقرير ===== */
document.getElementById("showReportBtn").onclick = () => {
  currentMonth = document.getElementById("monthInput").value;
  if (!currentMonth) return;

  mainPage.classList.add("hidden");
  reportPage.classList.remove("hidden");

  const ops = operations.filter(o => o.month === currentMonth);
  let income = 0, expense = 0, cats = {};

  ops.forEach(o => {
    if (o.type === "income") income += o.amount;
    else {
      expense += o.amount;
      cats[o.category] = (cats[o.category] || 0) + o.amount;
    }
  });

  document.getElementById("summaryIncome").textContent = income;
  document.getElementById("summaryExpense").textContent = expense;
  document.getElementById("summaryBalance").textContent = income - expense;

  if (chart) chart.destroy();
  chart = new Chart(document.getElementById("monthlyChart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(cats),
      datasets: [{ data: Object.values(cats) }]
    }
  });
};

/* ===== رجوع ===== */
document.querySelectorAll(".backBtn").forEach(b => {
  b.onclick = () => {
    reportPage.classList.add("hidden");
    operationsPage.classList.add("hidden");
    mainPage.classList.remove("hidden");
  };
});
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}
