// ==========================================
// MySavings SG - Main Application
// ==========================================

let monthlyRecords = {};
let expenses = [];
let currentMonth = "";

// Category colours for reports
const categoryColors = {
    "Food & Drinks": "#E89B45",
    "Transport": "#4D91D1",
    "Utilities": "#8B78C8",
    "Medical": "#D96C75",
    "Personal Grooming": "#D78AB5",
    "Shopping": "#4FAE91",
    "Others": "#929BA5"
};

const categories = Object.keys(categoryColors);

// ==========================================
// Screen Navigation
// ==========================================

function showScreen(screenName) {
    document.querySelectorAll(".app-screen").forEach(screen => {
        screen.classList.remove("active");
    });

    const selectedScreen = document.getElementById(screenName + "Screen");

    if (selectedScreen) {
        selectedScreen.classList.add("active");
    }

    const navScreens = ["home", "income", "expenses", "reports", "more"];

    document.querySelectorAll(".nav-button").forEach((button, index) => {
        button.classList.toggle("active", navScreens[index] === screenName);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==========================================
// Save and Load Data
// ==========================================

function saveData() {
    if (!currentMonth) return;

    monthlyRecords[currentMonth] = {
        salary: Number(document.getElementById("salary").value) || 0,
        additionalIncome: Number(document.getElementById("additionalIncome").value) || 0,
        expenses: expenses
    };

    localStorage.setItem(
        "mySavingsSG_monthly",
        JSON.stringify(monthlyRecords)
    );
}

function loadData() {
    const savedData = localStorage.getItem("mySavingsSG_monthly");

    if (savedData) {
        try {
            monthlyRecords = JSON.parse(savedData) || {};
        } catch (error) {
            console.error("Unable to read saved monthly records:", error);
            monthlyRecords = {};
        }
    } else {
        // Migrate records from the earlier version
        const oldData = localStorage.getItem("mySavingsSG");

        if (oldData) {
            try {
                const oldRecord = JSON.parse(oldData);

                if (currentMonth) {
                    monthlyRecords[currentMonth] = {
                        salary: Number(oldRecord.salary) || 0,
                        additionalIncome: Number(oldRecord.additionalIncome) || 0,
                        expenses: Array.isArray(oldRecord.expenses)
                            ? oldRecord.expenses
                            : []
                    };
                }
            } catch (error) {
                console.error("Unable to migrate old records:", error);
            }
        }
    }

    // Make sure every month's expenses are stored as an array
    Object.keys(monthlyRecords).forEach(month => {
        if (!Array.isArray(monthlyRecords[month].expenses)) {
            monthlyRecords[month].expenses = [];
        }
    });

    const record = monthlyRecords[currentMonth] || {
        salary: 0,
        additionalIncome: 0,
        expenses: []
    };

    document.getElementById("salary").value = record.salary || "";
    document.getElementById("additionalIncome").value =
        record.additionalIncome || "";

    expenses = Array.isArray(record.expenses)
        ? record.expenses
        : [];

    renderExpenses();
}

// ==========================================
// Financial Calculations
// ==========================================

function calculateSavings() {
    const salary =
        Number(document.getElementById("salary").value) || 0;

    const additionalIncome =
        Number(document.getElementById("additionalIncome").value) || 0;

    const totalIncome = salary + additionalIncome;

    const totalExpenses = expenses.reduce((total, expense) => {
        return total + (Number(expense.amount) || 0);
    }, 0);

    const balance = totalIncome - totalExpenses;

    // Main dashboard
    document.getElementById("totalIncome").textContent =
        totalIncome.toFixed(2);

    document.getElementById("totalExpenses").textContent =
        totalExpenses.toFixed(2);

    document.getElementById("balance").textContent =
        balance.toFixed(2);

    // Reports screen
    document.getElementById("reportIncome").textContent =
        totalIncome.toFixed(2);

    document.getElementById("reportExpenses").textContent =
        totalExpenses.toFixed(2);

    document.getElementById("reportBalance").textContent =
        balance.toFixed(2);

    saveData();
    renderExpenseBreakdown();
    renderExpensePieChart();
    renderMonthlyHistory();
    calculateAccumulatedSavings();
}

// ==========================================
// Add an Expense
// ==========================================

function addExpense() {
    const category = document.getElementById("category").value;

    const amount =
        Number(document.getElementById("expenseAmount").value);

    const description =
        document.getElementById("description").value.trim();

    if (!amount || amount <= 0) {
        alert("Please enter a valid expense amount.");
        return;
    }

    expenses.push({
        category: category,
        amount: amount,
        description: description || category
    });

    document.getElementById("expenseAmount").value = "";
    document.getElementById("description").value = "";

    renderExpenses();
    calculateSavings();
}

// ==========================================
// Display Expense Records
// ==========================================

function renderExpenses() {
    const expenseList = document.getElementById("expenseList");

    expenseList.innerHTML = "";

    if (expenses.length === 0) {
        const message = document.createElement("li");
        message.textContent = "No expenses recorded for this month yet.";
        expenseList.appendChild(message);
        return;
    }

    expenses.forEach((expense, index) => {
        const item = document.createElement("li");

        const details = document.createElement("span");
        details.textContent =
            `${expense.category} — ${expense.description || ""} — S$${(Number(expense.amount) || 0).toFixed(2)}`;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";

        editButton.addEventListener("click", () => {
            const newAmount = prompt(
                "Enter the revised amount:",
                expense.amount
            );

            if (newAmount === null) return;

            const revisedAmount = Number(newAmount);

            if (!Number.isFinite(revisedAmount) || revisedAmount <= 0) {
                alert("Please enter a valid amount.");
                return;
            }

            const newDescription = prompt(
                "Enter the revised description:",
                expense.description || ""
            );

            if (newDescription === null) return;

            expenses[index].amount = revisedAmount;
            expenses[index].description = newDescription.trim();

            renderExpenses();
            calculateSavings();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {
            if (confirm("Are you sure you want to delete this expense?")) {
                expenses.splice(index, 1);
                renderExpenses();
                calculateSavings();
            }
        });

        item.appendChild(details);
        item.appendChild(editButton);
        item.appendChild(deleteButton);

        expenseList.appendChild(item);
    });
}

// ==========================================
// Expense Breakdown
// ==========================================

function renderExpenseBreakdown() {
    const container = document.getElementById("expenseBreakdown");

    container.innerHTML = "";

    const totals = {};

    expenses.forEach(expense => {
        const category = expense.category || "Others";
        totals[category] =
            (totals[category] || 0) + (Number(expense.amount) || 0);
    });

    const totalExpenses = Object.values(totals)
        .reduce((sum, amount) => sum + amount, 0);

    if (totalExpenses === 0) {
        container.textContent = "Your expense breakdown will appear here.";
        return;
    }

    Object.entries(totals).forEach(([category, amount]) => {
        const percentage = (amount / totalExpenses) * 100;

        const row = document.createElement("div");
        row.className = "breakdown-row";

        const heading = document.createElement("div");
        heading.className = "breakdown-heading";

        const name = document.createElement("span");
        name.textContent = category;

        const value = document.createElement("span");
        value.textContent =
            `S$${amount.toFixed(2)} (${percentage.toFixed(1)}%)`;

        heading.appendChild(name);
        heading.appendChild(value);

        const track = document.createElement("div");
        track.className = "breakdown-track";

        const bar = document.createElement("div");
        bar.className = "breakdown-bar";
        bar.style.width = percentage + "%";
        bar.style.backgroundColor =
            categoryColors[category] || categoryColors["Others"];

        track.appendChild(bar);
        row.appendChild(heading);
        row.appendChild(track);

        container.appendChild(row);
    });
}

// ==========================================
// Interactive Expense Pie / Donut Chart
// ==========================================

function renderExpensePieChart() {
    const container = document.getElementById("expensePieChart");

    container.innerHTML = "";

    const totals = {};

    expenses.forEach(expense => {
        const category = expense.category || "Others";
        totals[category] =
            (totals[category] || 0) + (Number(expense.amount) || 0);
    });

    const entries = Object.entries(totals)
        .filter(([, amount]) => amount > 0);

    const total = entries.reduce((sum, [, amount]) => sum + amount, 0);

    if (total <= 0) {
        const message = document.createElement("p");
        message.textContent =
            "Add your expenses to see your spending chart.";
        container.appendChild(message);
        return;
    }

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");

    svg.setAttribute("viewBox", "0 0 240 240");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Expense breakdown donut chart");

    const radius = 82;
    const circumference = 2 * Math.PI * radius;

    let offset = 0;

    entries.forEach(([category, amount]) => {
        const percentage = amount / total;
        const segmentLength = percentage * circumference;

        const circle = document.createElementNS(svgNS, "circle");

        circle.setAttribute("cx", "120");
        circle.setAttribute("cy", "120");
        circle.setAttribute("r", radius);
        circle.setAttribute("fill", "none");
        circle.setAttribute(
            "stroke",
            categoryColors[category] || categoryColors["Others"]
        );
        circle.setAttribute("stroke-width", "36");
        circle.setAttribute(
            "stroke-dasharray",
            `${segmentLength} ${circumference - segmentLength}`
        );
        circle.setAttribute("stroke-dashoffset", -offset);
        circle.setAttribute("transform", "rotate(-90 120 120)");

        svg.appendChild(circle);

        offset += segmentLength;
    });

    // White centre of the donut
    const centre = document.createElementNS(svgNS, "circle");
    centre.setAttribute("cx", "120");
    centre.setAttribute("cy", "120");
    centre.setAttribute("r", "62");
    centre.setAttribute("fill", "white");

    svg.appendChild(centre);

    const totalLabel = document.createElementNS(svgNS, "text");
    totalLabel.setAttribute("x", "120");
    totalLabel.setAttribute("y", "112");
    totalLabel.setAttribute("text-anchor", "middle");
    totalLabel.setAttribute("font-size", "11");
    totalLabel.setAttribute("fill", "#777777");
    totalLabel.textContent = "TOTAL SPENDING";

    const totalValue = document.createElementNS(svgNS, "text");
    totalValue.setAttribute("x", "120");
    totalValue.setAttribute("y", "137");
    totalValue.setAttribute("text-anchor", "middle");
    totalValue.setAttribute("font-size", "17");
    totalValue.setAttribute("font-weight", "bold");
    totalValue.setAttribute("fill", "#176B50");
    totalValue.textContent = "S$" + total.toFixed(2);

    svg.appendChild(totalLabel);
    svg.appendChild(totalValue);

    container.appendChild(svg);

    // Interactive category legend
    const legend = document.createElement("div");
    legend.className = "chart-legend";

    entries.forEach(([category, amount]) => {
        const percentage = (amount / total) * 100;

        const row = document.createElement("div");
        row.className = "chart-legend-item";

        const dot = document.createElement("span");
        dot.className = "chart-legend-dot";
        dot.style.backgroundColor =
            categoryColors[category] || categoryColors["Others"];

        const label = document.createElement("span");
        label.textContent = category;

        const value = document.createElement("strong");
        value.textContent =
            `S$${amount.toFixed(2)} · ${percentage.toFixed(1)}%`;

        row.appendChild(dot);
        row.appendChild(label);
        row.appendChild(value);

        legend.appendChild(row);
    });

    container.appendChild(legend);
}

// ==========================================
// Accumulated Savings
// ==========================================

function calculateAccumulatedSavings() {
    let accumulated = 0;

    Object.values(monthlyRecords).forEach(record => {
        const income =
            (Number(record.salary) || 0) +
            (Number(record.additionalIncome) || 0);

        const expensesTotal = (record.expenses || []).reduce(
            (sum, expense) => sum + (Number(expense.amount) || 0),
            0
        );

        accumulated += income - expensesTotal;
    });

    const formatted = accumulated.toFixed(2);

    document.getElementById("accumulatedSavings").textContent = formatted;
    document.getElementById("savingsTotal").textContent = formatted;
}

// ==========================================
// Monthly History
// ==========================================

function renderMonthlyHistory() {
    const container = document.getElementById("monthlyHistory");

    container.innerHTML = "";

    const months = Object.keys(monthlyRecords).sort().reverse();

    if (months.length === 0) {
        container.textContent = "Your monthly history will appear here.";
        return;
    }

    months.forEach(month => {
        const record = monthlyRecords[month];

        const income =
            (Number(record.salary) || 0) +
            (Number(record.additionalIncome) || 0);

        const totalExpenses = (record.expenses || []).reduce(
            (sum, expense) => sum + (Number(expense.amount) || 0),
            0
        );

        const balance = income - totalExpenses;

        const card = document.createElement("div");
        card.className = "history-card";

        const heading = document.createElement("h3");
        heading.textContent = month;

        const details = document.createElement("p");
        details.textContent =
            `Income: S$${income.toFixed(2)} | Expenses: S$${totalExpenses.toFixed(2)} | Balance: S$${balance.toFixed(2)}`;

        card.appendChild(heading);
        card.appendChild(details);

        container.appendChild(card);
    });
}

// ==========================================
// Download Financial Records as CSV
// ==========================================

function exportCSV() {
    const rows = [
        ["Month", "Type", "Category", "Description", "Amount"]
    ];

    Object.keys(monthlyRecords).sort().forEach(month => {
        const record = monthlyRecords[month];

        const salary = Number(record.salary) || 0;
        const additionalIncome = Number(record.additionalIncome) || 0;

        rows.push([
            month,
            "Salary",
            "Income",
            "Monthly Salary",
            salary.toFixed(2)
        ]);

        rows.push([
            month,
            "Additional Income",
            "Income",
            "Additional Income",
            additionalIncome.toFixed(2)
        ]);

        (record.expenses || []).forEach(expense => {
            rows.push([
                month,
                "Expense",
                expense.category || "Others",
                expense.description || "",
                (Number(expense.amount) || 0).toFixed(2)
            ]);
        });

        const income = salary + additionalIncome;

        const totalExpenses = (record.expenses || []).reduce(
            (sum, expense) => sum + (Number(expense.amount) || 0),
            0
        );

        rows.push([
            month,
            "Monthly Total",
            "",
            "Total Income",
            income.toFixed(2)
        ]);

        rows.push([
            month,
            "Monthly Total",
            "",
            "Total Expenses",
            totalExpenses.toFixed(2)
        ]);

        rows.push([
            month,
            "Monthly Total",
            "",
            "Balance",
            (income - totalExpenses).toFixed(2)
        ]);
    });

    const csvContent = rows.map(row =>
        row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "MySavingsSG_Financial_Records.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// ==========================================
// Month Selection and Initial Setup
// ==========================================

const monthInput = document.getElementById("selectedMonth");

const today = new Date();

const thisMonth =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0");

currentMonth = thisMonth;
monthInput.value = currentMonth;

// Load the selected month's information
loadData();
calculateSavings();

// Save income automatically when changed
document.getElementById("salary").addEventListener("change", calculateSavings);
document.getElementById("additionalIncome").addEventListener("change", calculateSavings);

// Save the current month before switching to another month
monthInput.addEventListener("change", () => {
    saveData();

    currentMonth = monthInput.value;

    loadData();
    calculateSavings();
});

// Register the Progressive Web App service worker
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("service-worker.js")
            .catch(error => {
                console.log("Service worker registration failed:", error);
            });
    });
}
