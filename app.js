// MySavings SG - Financial Calculator

let monthlyRecords = {};

let expenses = [];

let currentMonth = "";

// Save information inside the browser
function saveData() {

    if (!currentMonth) return;

    monthlyRecords[currentMonth] = {
        salary: document.getElementById("salary").value,
        additionalIncome: document.getElementById("additionalIncome").value,
        expenses: expenses
    };

    localStorage.setItem(
        "mySavingsSG_monthly",
        JSON.stringify(monthlyRecords)
    );
}

// Load previously saved information
function loadData() {

    let savedMonthlyData =
        localStorage.getItem("mySavingsSG_monthly");

    if (savedMonthlyData) {

        monthlyRecords = JSON.parse(savedMonthlyData);

    } else {

        // Transfer the old saved records
        let oldData = localStorage.getItem("mySavingsSG");

        if (oldData) {

            let previousData = JSON.parse(oldData);

            monthlyRecords[currentMonth] = {
                salary: previousData.salary || "",
                additionalIncome: previousData.additionalIncome || "",
                expenses: previousData.expenses || []
            };

            localStorage.setItem(
                "mySavingsSG_monthly",
                JSON.stringify(monthlyRecords)
            );
        }
    }

    let monthData = monthlyRecords[currentMonth];

    if (monthData) {

        document.getElementById("salary").value =
            monthData.salary;

        document.getElementById("additionalIncome").value =
            monthData.additionalIncome;

        expenses = monthData.expenses || [];

    } else {

        document.getElementById("salary").value = "";

        document.getElementById("additionalIncome").value = "";

        expenses = [];
    }

    renderExpenses();
}
// Display monthly financial history
function renderMonthlyHistory() {

    let historyContainer =
        document.getElementById("monthlyHistory");

    historyContainer.innerHTML = "";

    let months = Object.keys(monthlyRecords).sort().reverse();

    months.forEach(function(month) {

        let record = monthlyRecords[month];

        let income =
            Number(record.salary || 0) +
            Number(record.additionalIncome || 0);

        let expensesTotal = 0;

        record.expenses.forEach(function(expense) {
            expensesTotal += expense.amount;
        });

        let balance = income - expensesTotal;

        let monthDate = new Date(
            Number(month.substring(0, 4)),
            Number(month.substring(5, 7)) - 1
        );

        let monthName = monthDate.toLocaleDateString(
            "en-SG",
            { month: "long", year: "numeric" }
        );

        let entry = document.createElement("div");

        entry.style.border = "1px solid #cccccc";
        entry.style.padding = "12px";
        entry.style.marginBottom = "10px";
        entry.style.borderRadius = "8px";

        let heading = document.createElement("h3");
        heading.textContent = monthName;

        let incomeText = document.createElement("p");
        incomeText.textContent =
            "Total Income: S$" + income.toFixed(2);

        let expenseText = document.createElement("p");
        expenseText.textContent =
            "Total Expenses: S$" + expensesTotal.toFixed(2);

        let balanceText = document.createElement("p");
        balanceText.textContent =
            "Remaining Savings: S$" + balance.toFixed(2);

        entry.appendChild(heading);
        entry.appendChild(incomeText);
        entry.appendChild(expenseText);
        entry.appendChild(balanceText);

        historyContainer.appendChild(entry);

    });
}
// Display expense breakdown by category
function renderExpenseBreakdown() {

    let container =
        document.getElementById("expenseBreakdown");

    container.innerHTML = "";

    let categoryTotals = {};

    // Group expenses by category
    expenses.forEach(function(expense) {

        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }

        categoryTotals[expense.category] += expense.amount;

    });

    let totalExpenses = Object.values(categoryTotals)
        .reduce(function(total, amount) {
            return total + amount;
        }, 0);

    // Display each category
    Object.keys(categoryTotals).forEach(function(category) {

        let amount = categoryTotals[category];

        let percentage = totalExpenses > 0
            ? (amount / totalExpenses) * 100
            : 0;

        let item = document.createElement("div");

        item.style.marginBottom = "15px";

        let heading = document.createElement("p");

        heading.textContent =
            category + " — S$" + amount.toFixed(2);

        item.appendChild(heading);

        let barBackground = document.createElement("div");

        barBackground.style.backgroundColor = "#e0e0e0";
        barBackground.style.height = "10px";
        barBackground.style.borderRadius = "10px";
        barBackground.style.overflow = "hidden";

        let bar = document.createElement("div");

        bar.style.backgroundColor = "#26965B";
        bar.style.height = "10px";
        bar.style.width = percentage + "%";
        bar.style.borderRadius = "10px";

        barBackground.appendChild(bar);

        item.appendChild(barBackground);

        container.appendChild(item);

    });

    if (totalExpenses === 0) {

        container.textContent = "No expenses recorded for this month.";

    }
}
// Calculate accumulated savings across all months
function calculateAccumulatedSavings() {

    let accumulatedSavings = 0;

    Object.keys(monthlyRecords).forEach(function(month) {

        let record = monthlyRecords[month];

        let income =
            Number(record.salary || 0) +
            Number(record.additionalIncome || 0);

        let totalExpenses = 0;

        record.expenses.forEach(function(expense) {
            totalExpenses += expense.amount;
        });

        let monthlyBalance = income - totalExpenses;

        accumulatedSavings += monthlyBalance;

    });

    document.getElementById("accumulatedSavings").textContent =
        accumulatedSavings.toFixed(2);
}



// Display expense records with Edit and Delete buttons
function renderExpenses() {

    let expenseList =
        document.getElementById("expenseList");

    expenseList.innerHTML = "";

    expenses.forEach(function(expense, index) {

        let newExpense = document.createElement("li");

        newExpense.style.marginBottom = "12px";

        let expenseText = document.createElement("span");

        expenseText.textContent =
            expense.category + " - " +
            expense.description + " - S$" +
            expense.amount.toFixed(2) + " ";

        // Edit button
        let editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.onclick = function() {

            let newAmount = prompt(
                "Enter corrected expense amount:",
                expense.amount
            );

            if (newAmount === null) return;

            let amount = Number(newAmount);

            if (!Number.isFinite(amount) || amount <= 0) {
                alert("Please enter a valid amount.");
                return;
            }

            let newDescription = prompt(
                "Enter corrected description:",
                expense.description
            );

            if (newDescription === null) return;

            expense.amount = amount;
            expense.description = newDescription.trim();

            renderExpenses();
            calculateSavings();

        };

        // Delete button
        let deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.onclick = function() {

            let confirmDelete = confirm(
                "Are you sure you want to delete this expense?"
            );

            if (confirmDelete) {

                expenses.splice(index, 1);

                renderExpenses();
                calculateSavings();

            }

        };

        newExpense.appendChild(expenseText);
        newExpense.appendChild(editButton);
        newExpense.appendChild(deleteButton);

        expenseList.appendChild(newExpense);

    });
}
// Calculate total income and savings
function calculateSavings() {

    let salary = Number(document.getElementById("salary").value) || 0;

    let additionalIncome = Number(document.getElementById("additionalIncome").value) || 0;

    let totalIncome = salary + additionalIncome;

    let totalExpenses = 0;

    expenses.forEach(function(expense) {
        totalExpenses += expense.amount;
    });

    let balance = totalIncome - totalExpenses;

    document.getElementById("totalIncome").textContent = totalIncome.toFixed(2);

    document.getElementById("totalExpenses").textContent = totalExpenses.toFixed(2);

    document.getElementById("balance").textContent = balance.toFixed(2);

    saveData();
    renderMonthlyHistory();
    calculateAccumulatedSavings();
    renderExpenseBreakdown();

 
}

// Add a new expense
function addExpense() {

    let category = document.getElementById("category").value;

    let amount = Number(document.getElementById("expenseAmount").value);

    let description = document.getElementById("description").value;

    if (amount <= 0 || !Number.isFinite(amount)) {
        alert("Please enter a valid expense amount.");
        return;
    }

    expenses.push({
        category: category,
        amount: amount,
        description: description
    });

    document.getElementById("expenseAmount").value = "";
    document.getElementById("description").value = "";

    renderExpenses();

    calculateSavings();
}

// Start the application
// Start the application
let selectedMonth = document.getElementById("selectedMonth");

let currentDate = new Date();

currentMonth = currentDate.getFullYear() + "-" +
    String(currentDate.getMonth() + 1).padStart(2, "0");

selectedMonth.value = currentMonth;

// Load records when a different month is selected
selectedMonth.addEventListener("change", function() {

    currentMonth = selectedMonth.value;

    loadData();

    calculateSavings();

});

// Start the application
loadData();
calculateSavings();
// Register service worker

if ("serviceWorker" in navigator) {

    window.addEventListener("load", function() {

        navigator.serviceWorker.register("./service-worker.js")

            .then(function(registration) {
                console.log("Service Worker registered successfully");
            })

            .catch(function(error) {
                console.log("Service Worker registration failed:", error);
            });

    });

}
// Export all monthly financial records to CSV
function exportCSV() {

    let csvRows = [];

    // CSV column headings
    csvRows.push([
        "Month",
        "Salary",
        "Additional Income",
        "Category",
        "Description",
        "Expense Amount",
        "Total Income",
        "Total Expenses",
        "Monthly Balance"
    ]);

    // Prepare every month's records
    Object.keys(monthlyRecords).sort().forEach(function(month) {

        let record = monthlyRecords[month];

        let salary = Number(record.salary || 0);
        let additionalIncome = Number(record.additionalIncome || 0);

        let totalIncome = salary + additionalIncome;

        let totalExpenses = (record.expenses || []).reduce(
            function(total, expense) {
                return total + Number(expense.amount || 0);
            }, 0
        );

        let balance = totalIncome - totalExpenses;

        // Include one row for each expense
        if (record.expenses && record.expenses.length > 0) {

            record.expenses.forEach(function(expense) {

                csvRows.push([
                    month,
                    salary.toFixed(2),
                    additionalIncome.toFixed(2),
                    expense.category,
                    expense.description,
                    Number(expense.amount).toFixed(2),
                    totalIncome.toFixed(2),
                    totalExpenses.toFixed(2),
                    balance.toFixed(2)
                ]);

            });

        } else {

            // Include months without expenses
            csvRows.push([
                month,
                salary.toFixed(2),
                additionalIncome.toFixed(2),
                "",
                "",
                "0.00",
                totalIncome.toFixed(2),
                totalExpenses.toFixed(2),
                balance.toFixed(2)
            ]);

        }

    });

    // Format values safely for CSV
    function formatCSV(value) {

        let text = String(value ?? "");

        // Prevent spreadsheet formula interpretation
        if (/^[=+\-@]/.test(text)) {
            text = "'" + text;
        }

        return '"' + text.replace(/"/g, '""') + '"';
    }

    let csvContent = csvRows.map(function(row) {

        return row.map(formatCSV).join(",");

    }).join("\r\n");

    // Create downloadable file
    let file = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    let downloadLink = document.createElement("a");

    let fileURL = URL.createObjectURL(file);

    downloadLink.href = fileURL;
    downloadLink.download = "MySavingsSG_Financial_Records.csv";

    document.body.appendChild(downloadLink);

    downloadLink.click();

    document.body.removeChild(downloadLink);

    URL.revokeObjectURL(fileURL);

    alert("Your financial records have been exported!");

}