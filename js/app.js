const STORAGE_KEY = "fbr_sales_tax_tracker_v2";

const STATUS_OPTIONS = [
  { value: "Unsubmitted",          cssClass: "st-unsubmitted" },
  { value: "PSID Sent",            cssClass: "st-psid-sent" },
  { value: "PSID Submitted",       cssClass: "st-psid-submitted" },
  { value: "Annex C",              cssClass: "st-annex-c" },
  { value: "Annex F&J Completed",  cssClass: "st-annex-fj" },
  { value: "Submitted",            cssClass: "st-submitted" }
];

const DEFAULT_DATA = {
  months: ["September 2025", "October 2025", "November 2025", "December 2025"],
  companies: [
    {
      id: "c1",
      name: "Umair Trader",
      userId: "3310083724359",
      password: "Umer@123",
      pin: "5343",
      statuses: {
        "September 2025": "Submitted",
        "October 2025": "Submitted",
        "November 2025": "Unsubmitted",
        "December 2025": "Unsubmitted"
      }
    },
    {
      id: "c2",
      name: "Javed Footwear",
      userId: "3310008917315",
      password: "Javed@123",
      pin: "1458",
      statuses: {
        "September 2025": "Submitted",
        "October 2025": "Submitted",
        "November 2025": "Unsubmitted",
        "December 2025": "Unsubmitted"
      }
    },
    {
      id: "c3",
      name: "Nicelook Footwear",
      userId: "3310006942489",
      password: "Aamir@1234",
      pin: "123",
      statuses: {
        "September 2025": "Submitted",
        "October 2025": "PSID Sent",
        "November 2025": "Unsubmitted",
        "December 2025": "Unsubmitted"
      }
    },
    {
      id: "c4",
      name: "AL-MUFLIHOON TRADERS",
      userId: "3310233390049",
      password: "Attique@12345",
      pin: "1234",
      statuses: {
        "September 2025": "Submitted",
        "October 2025": "Submitted",
        "November 2025": "Unsubmitted",
        "December 2025": "Unsubmitted"
      }
    },
    {
      id: "c5",
      name: "AR Enterprises",
      userId: "3310430139479",
      password: "Sj@123456",
      pin: "1234",
      statuses: {
        "September 2025": "Submitted",
        "October 2025": "Submitted",
        "November 2025": "Unsubmitted",
        "December 2025": "Unsubmitted"
      }
    },
    {
      id: "c6",
      name: "WECS",
      userId: "3310420695891",
      password: "Se@123456",
      pin: "1234",
      statuses: {
        "September 2025": "Submitted",
        "October 2025": "PSID Sent",
        "November 2025": "Unsubmitted",
        "December 2025": "Unsubmitted"
      }
    },
    {
      id: "c7",
      name: "SR Enterprises",
      userId: "3310218618501",
      password: "Srent@1962",
      pin: "1234",
      statuses: {
        "September 2025": "Submitted",
        "October 2025": "Submitted",
        "November 2025": "Unsubmitted",
        "December 2025": "Unsubmitted"
      }
    },
    {
      id: "c8",
      name: "Umair Shoes Company",
      userId: "3310068367295",
      password: "Ta@12345",
      pin: "1234",
      statuses: {
        "September 2025": "Submitted",
        "October 2025": "Submitted",
        "November 2025": "Unsubmitted",
        "December 2025": "Unsubmitted"
      }
    },
    {
      id: "c9",
      name: "Bismillah Trader",
      userId: "3310044263497",
      password: "Gillsons@1398",
      pin: "RANA MUHAMMAD ZULFIQAR",
      statuses: {
        "September 2025": "Unsubmitted",
        "October 2025": "Unsubmitted",
        "November 2025": "Unsubmitted",
        "December 2025": "Unsubmitted"
      }
    }
  ]
};

let appState = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.months) && Array.isArray(parsed.companies)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Could not read localStorage, using defaults:", err);
  }
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    document.getElementById("lastSavedText").textContent = `Auto-saved at ${now}`;
  } catch (err) {
    console.error("Failed to save state:", err);
  }
}

function getStatusClass(statusValue) {
  const found = STATUS_OPTIONS.find((opt) => opt.value === statusValue);
  return found ? found.cssClass : "st-unsubmitted";
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2200);
}

function copyText(text, label) {
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    showToast(`${label} copied: ${text}`);
  }).catch(() => {
    showToast("Copy failed");
  });
}

function removeMonthColumn(monthLabel) {
  if (appState.months.length <= 1) {
    alert("At least one month column must remain in the tracker.");
    return;
  }
  if (!confirm(`Remove the "${monthLabel}" column and its statuses?`)) {
    return;
  }
  appState.months = appState.months.filter((m) => m !== monthLabel);
  appState.companies.forEach((comp) => {
    if (comp.statuses && monthLabel in comp.statuses) {
      delete comp.statuses[monthLabel];
    }
  });
  saveState();
  renderAll();
  renderManageMonthsList();
  showToast(`Removed ${monthLabel}`);
}

function renderManageMonthsList() {
  const container = document.getElementById("monthListContainer");
  if (!container) return;
  container.innerHTML = "";

  const disableDelete = appState.months.length <= 1;

  appState.months.forEach((m) => {
    const li = document.createElement("li");
    li.className = "month-manage-item";
    li.innerHTML = `
      <span>${escapeHtml(m)}</span>
      <button type="button" class="btn-remove-month" data-month="${escapeHtml(m)}" ${disableDelete ? "disabled" : ""}>
        Remove
      </button>
    `;
    container.appendChild(li);
  });

  container.querySelectorAll(".btn-remove-month").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = btn.getAttribute("data-month");
      removeMonthColumn(m);
    });
  });
}

function renderSummaryControls() {
  const select = document.getElementById("summaryMonthSelect");
  const currentVal = select.value;
  select.innerHTML = "";
  appState.months.forEach((m) => {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    select.appendChild(opt);
  });
  if (appState.months.includes(currentVal)) {
    select.value = currentVal;
  } else if (appState.months.length > 0) {
    select.value = appState.months[appState.months.length - 1];
  }
}

function renderKPIs() {
  const selectedMonth = document.getElementById("summaryMonthSelect").value;
  const grid = document.getElementById("kpiGrid");
  grid.innerHTML = "";

  // Total card
  const totalCard = document.createElement("div");
  totalCard.className = "kpi-card";
  totalCard.style.backgroundColor = "#f8fafc";
  totalCard.innerHTML = `
    <span class="kpi-label" style="color:#1e293b;">Total Clients</span>
    <span class="kpi-value" style="color:#0f172a;">${appState.companies.length}</span>
  `;
  grid.appendChild(totalCard);

  STATUS_OPTIONS.forEach((opt) => {
    const count = appState.companies.filter(
      (c) => (c.statuses[selectedMonth] || "Unsubmitted") === opt.value
    ).length;

    const card = document.createElement("div");
    card.className = `kpi-card ${opt.cssClass}`;
    card.innerHTML = `
      <span class="kpi-label">${opt.value}</span>
      <span class="kpi-value">${count}</span>
    `;
    grid.appendChild(card);
  });
}

function renderTable() {
  const thead = document.getElementById("tableHead");
  const tbody = document.getElementById("tableBody");
  const searchQuery = document.getElementById("searchInput").value.trim().toLowerCase();
  const statusFilter = document.getElementById("statusFilter").value;
  const showCreds = document.getElementById("togglePasswords").checked;

  // Build Table Header
  const monthCount = appState.months.length;
  const canRemoveMonth = monthCount > 1;

  thead.innerHTML = `
    <tr class="group-header">
      <th colspan="5" class="cred-group">CLIENT &amp; FBR PORTAL CREDENTIALS</th>
      <th colspan="${monthCount}" class="month-group">MONTHLY SALES TAX RETURN STATUS (2025–2026)</th>
      <th rowspan="3" style="background:#1b365d; color:#fff; width:100px;">Actions</th>
    </tr>
    <tr class="col-header">
      <th rowspan="2">Sr. No.</th>
      <th rowspan="2">Company Name</th>
      <th rowspan="2">User ID</th>
      <th rowspan="2">Password</th>
      <th rowspan="2">PIN</th>
      ${appState.months
        .map(
          (m) => `
          <th class="month-col-head">
            <div class="month-head-inner">
              <span>${escapeHtml(m)}</span>
              ${
                canRemoveMonth
                  ? `<button type="button" class="remove-month-icon" data-remove-month="${escapeHtml(m)}" title="Remove ${escapeHtml(m)} column">&times;</button>`
                  : ""
              }
            </div>
          </th>`
        )
        .join("")}
    </tr>
    <tr class="sub-header">
      ${appState.months.map(() => `<th>Status</th>`).join("")}
    </tr>
  `;

  // Filter rows
  const filtered = appState.companies.filter((comp) => {
    const matchesSearch =
      comp.name.toLowerCase().includes(searchQuery) ||
      comp.userId.toLowerCase().includes(searchQuery);
    if (!matchesSearch) return false;

    if (statusFilter === "ALL") return true;
    return appState.months.some(
      (m) => (comp.statuses[m] || "Unsubmitted") === statusFilter
    );
  });

  tbody.innerHTML = "";

  filtered.forEach((comp, index) => {
    const tr = document.createElement("tr");

    const displayPass = showCreds ? escapeHtml(comp.password) : "••••••••";
    const displayPin = showCreds ? escapeHtml(comp.pin) : "••••";

    let monthCellsHtml = "";
    appState.months.forEach((month) => {
      const currentStatus = comp.statuses[month] || "Unsubmitted";
      const cssClass = getStatusClass(currentStatus);

      const optionsHtml = STATUS_OPTIONS.map(
        (opt) =>
          `<option value="${opt.value}" ${opt.value === currentStatus ? "selected" : ""}>${opt.value}</option>`
      ).join("");

      monthCellsHtml += `
        <td style="text-align:center;">
          <select
            class="status-select ${cssClass}"
            data-company-id="${comp.id}"
            data-month="${escapeHtml(month)}"
          >
            ${optionsHtml}
          </select>
        </td>
      `;
    });

    tr.innerHTML = `
      <td class="col-sr">${index + 1}</td>
      <td class="col-company">${escapeHtml(comp.name)}</td>
      <td class="mono-cell" title="Click to copy User ID" data-copy="${escapeHtml(comp.userId)}" data-label="User ID">${escapeHtml(comp.userId)}</td>
      <td class="mono-cell" title="Click to copy Password" data-copy="${escapeHtml(comp.password)}" data-label="Password">${displayPass}</td>
      <td class="mono-cell" title="Click to copy PIN" data-copy="${escapeHtml(comp.pin)}" data-label="PIN">${displayPin}</td>
      ${monthCellsHtml}
      <td>
        <div class="action-btns">
          <button class="icon-btn edit-btn" data-id="${comp.id}" title="Edit Company">Edit</button>
          <button class="icon-btn del del-btn" data-id="${comp.id}" title="Delete Company">Del</button>
        </div>
      </td>
    `;

    tbody.appendChild(tr);
  });

  bindTableEvents();
}

function bindTableEvents() {
  // Remove Month column icon in table header
  document.querySelectorAll(".remove-month-icon").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const monthLabel = btn.getAttribute("data-remove-month");
      removeMonthColumn(monthLabel);
    });
  });

  // Status dropdown change
  document.querySelectorAll(".status-select").forEach((sel) => {
    sel.addEventListener("change", (e) => {
      const compId = e.target.getAttribute("data-company-id");
      const month = e.target.getAttribute("data-month");
      const newStatus = e.target.value;

      const company = appState.companies.find((c) => c.id === compId);
      if (company) {
        company.statuses[month] = newStatus;
        e.target.className = `status-select ${getStatusClass(newStatus)}`;
        saveState();
        renderKPIs();
      }
    });
  });

  // Click-to-copy credentials
  document.querySelectorAll(".mono-cell").forEach((cell) => {
    cell.addEventListener("click", () => {
      const val = cell.getAttribute("data-copy");
      const lbl = cell.getAttribute("data-label");
      copyText(val, lbl);
    });
  });

  // Edit button
  document.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      openCompanyModal(id);
    });
  });

  // Delete button
  document.querySelectorAll(".del-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const comp = appState.companies.find((c) => c.id === id);
      if (comp && confirm(`Delete "${comp.name}" from the tracker?`)) {
        appState.companies = appState.companies.filter((c) => c.id !== id);
        saveState();
        renderAll();
      }
    });
  });
}

function openCompanyModal(companyId = null) {
  const modal = document.getElementById("companyModal");
  const title = document.getElementById("modalTitle");
  const idInput = document.getElementById("editCompanyId");
  const nameInput = document.getElementById("compName");
  const uidInput = document.getElementById("compUserId");
  const passInput = document.getElementById("compPassword");
  const pinInput = document.getElementById("compPin");

  if (companyId) {
    const comp = appState.companies.find((c) => c.id === companyId);
    if (!comp) return;
    title.textContent = "Edit Company Details";
    idInput.value = comp.id;
    nameInput.value = comp.name;
    uidInput.value = comp.userId;
    passInput.value = comp.password;
    pinInput.value = comp.pin;
  } else {
    title.textContent = "Add New Company";
    idInput.value = "";
    nameInput.value = "";
    uidInput.value = "";
    passInput.value = "";
    pinInput.value = "";
  }

  modal.classList.remove("hidden");
}

function exportToExcel() {
  if (typeof XLSX === "undefined") {
    alert("Excel library is still loading. Please check your internet connection or try again in a moment.");
    return;
  }

  const headers = ["Sr. No.", "Company Name", "User ID", "Password", "PIN", ...appState.months];
  const rows = appState.companies.map((comp, idx) => [
    idx + 1,
    comp.name,
    comp.userId,
    comp.password,
    comp.pin,
    ...appState.months.map((m) => comp.statuses[m] || "Unsubmitted")
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sales Tax Tracker");
  XLSX.writeFile(workbook, "Sales_Tax_Return_Tracker.xlsx");
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderAll() {
  renderSummaryControls();
  renderKPIs();
  renderTable();
}

// Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  renderAll();

  document.getElementById("summaryMonthSelect").addEventListener("change", renderKPIs);
  document.getElementById("searchInput").addEventListener("input", renderTable);
  document.getElementById("statusFilter").addEventListener("change", renderTable);
  document.getElementById("togglePasswords").addEventListener("change", renderTable);

  // Add Company Modal
  document.getElementById("btnAddCompany").addEventListener("click", () => openCompanyModal());
  document.getElementById("closeModalBtn").addEventListener("click", () => {
    document.getElementById("companyModal").classList.add("hidden");
  });
  document.getElementById("cancelModalBtn").addEventListener("click", () => {
    document.getElementById("companyModal").classList.add("hidden");
  });

  document.getElementById("companyForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const editId = document.getElementById("editCompanyId").value;
    const name = document.getElementById("compName").value.trim();
    const userId = document.getElementById("compUserId").value.trim();
    const password = document.getElementById("compPassword").value.trim();
    const pin = document.getElementById("compPin").value.trim();

    if (editId) {
      const comp = appState.companies.find((c) => c.id === editId);
      if (comp) {
        comp.name = name;
        comp.userId = userId;
        comp.password = password;
        comp.pin = pin;
      }
    } else {
      const statuses = {};
      appState.months.forEach((m) => {
        statuses[m] = "Unsubmitted";
      });
      appState.companies.push({
        id: "c_" + Date.now(),
        name,
        userId,
        password,
        pin,
        statuses
      });
    }

    saveState();
    document.getElementById("companyModal").classList.add("hidden");
    renderAll();
    showToast(editId ? "Company updated!" : "Company added!");
  });

  // Add Month Modal
  document.getElementById("btnAddMonth").addEventListener("click", () => {
    document.getElementById("monthModal").classList.remove("hidden");
  });
  document.getElementById("closeMonthModalBtn").addEventListener("click", () => {
    document.getElementById("monthModal").classList.add("hidden");
  });
  document.getElementById("cancelMonthModalBtn").addEventListener("click", () => {
    document.getElementById("monthModal").classList.add("hidden");
  });

  document.getElementById("monthForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const mName = document.getElementById("newMonthName").value;
    const mYear = document.getElementById("newMonthYear").value;
    const label = `${mName} ${mYear}`;

    if (appState.months.includes(label)) {
      alert(`${label} already exists in the table!`);
      return;
    }

    appState.months.push(label);
    appState.companies.forEach((c) => {
      c.statuses[label] = "Unsubmitted";
    });

    saveState();
    document.getElementById("monthModal").classList.add("hidden");
    renderAll();
    showToast(`Added ${label}`);
  });

  // Manage / Remove Months Modal
  document.getElementById("btnManageMonths").addEventListener("click", () => {
    renderManageMonthsList();
    document.getElementById("manageMonthsModal").classList.remove("hidden");
  });
  document.getElementById("closeManageMonthsBtn").addEventListener("click", () => {
    document.getElementById("manageMonthsModal").classList.add("hidden");
  });
  document.getElementById("doneManageMonthsBtn").addEventListener("click", () => {
    document.getElementById("manageMonthsModal").classList.add("hidden");
  });

  // Export Excel
  document.getElementById("btnExportExcel").addEventListener("click", exportToExcel);

  // Backup Dropdown Toggle
  const backupBtn = document.getElementById("btnBackupMenu");
  const backupMenu = document.getElementById("backupDropdown");
  backupBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    backupMenu.classList.toggle("hidden");
  });
  document.addEventListener("click", () => backupMenu.classList.add("hidden"));

  // Download JSON Backup
  document.getElementById("btnDownloadJson").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Sales_Tax_Tracker_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Restore JSON Backup
  document.getElementById("inputRestoreJson").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const imported = JSON.parse(evt.target.result);
        if (imported && Array.isArray(imported.months) && Array.isArray(imported.companies)) {
          appState = imported;
          saveState();
          renderAll();
          showToast("Backup restored successfully!");
        } else {
          alert("Invalid backup file format.");
        }
      } catch (err) {
        alert("Could not parse JSON file.");
      }
    };
    reader.readAsText(file);
  });

  // Reset Default
  document.getElementById("btnResetDefault").addEventListener("click", () => {
    if (confirm("Reset all records and statuses back to the original Excel data?")) {
      appState = JSON.parse(JSON.stringify(DEFAULT_DATA));
      saveState();
      renderAll();
      showToast("Reset to default data");
    }
  });
});
