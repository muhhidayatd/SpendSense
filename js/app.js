class ExpenseManager {

    constructor() {

        this.transactions =
            JSON.parse(
                localStorage.getItem("transactions")
            ) || [];

        this.budget =
            Number(
                localStorage.getItem("budget")
            ) || 0;

        this.pieChart = null;
        this.barChart = null;

        this.initialize();
    }

    initialize() {

        this.cacheDOM();
        this.bindEvents();
        this.render();
    }

    cacheDOM() {

        this.form =
            document.getElementById("expenseForm");

        this.transactionList =
            document.getElementById("transactionList");

        this.totalExpense =
            document.getElementById("totalExpense");

        this.budgetInput =
            document.getElementById("budgetInput");

        this.progressFill =
            document.getElementById("progressFill");

        this.budgetPercent =
            document.getElementById("budgetPercent");

        this.budgetStatus =
            document.getElementById("budgetStatus");

        this.searchInput =
            document.getElementById("searchInput");

        this.filterCategory =
            document.getElementById("filterCategory");

        this.sortSelect =
            document.getElementById("sortSelect");

        this.themeToggle =
            document.getElementById("themeToggle");

        this.exportBtn =
            document.getElementById("exportBtn");
    }

    bindEvents() {

        this.form.addEventListener(
            "submit",
            this.addTransaction.bind(this)
        );

        this.budgetInput.addEventListener(
            "input",
            this.updateBudget.bind(this)
        );

        this.searchInput.addEventListener(
            "input",
            () => this.render()
        );

        this.filterCategory.addEventListener(
            "change",
            () => this.render()
        );

        this.sortSelect.addEventListener(
            "change",
            () => this.render()
        );

        this.themeToggle.addEventListener(
            "click",
            this.toggleTheme.bind(this)
        );

        this.exportBtn.addEventListener(
            "click",
            this.exportCSV.bind(this)
        );
    }

    addTransaction(event) {

        event.preventDefault();

        const title =
            document.getElementById("title").value;

        const amount =
            Number(
                document.getElementById("amount").value
            );

        const category =
            document.getElementById("category").value;

        const note =
            document.getElementById("note").value;

        const transaction = {
            id: crypto.randomUUID(),
            title,
            amount,
            category,
            note,
            date: new Date().toLocaleDateString()
        };

        this.transactions.push(transaction);

        this.saveData();

        this.form.reset();

        this.render();
    }

    deleteTransaction(id) {

        this.transactions =
            this.transactions.filter(
                item => item.id !== id
            );

        this.saveData();

        this.render();
    }

    editTransaction(id) {

        const item =
            this.transactions.find(
                t => t.id === id
            );

        if(!item) return;

        const title =
            prompt(
                "Edit Title",
                item.title
            );

        const amount =
            prompt(
                "Edit Amount",
                item.amount
            );

        if(!title || !amount) return;

        item.title = title;
        item.amount = Number(amount);

        this.saveData();

        this.render();
    }

    updateBudget() {

        this.budget =
            Number(
                this.budgetInput.value
            );

        localStorage.setItem(
            "budget",
            this.budget
        );

        this.render();
    }

    saveData() {

        localStorage.setItem(
            "transactions",
            JSON.stringify(
                this.transactions
            )
        );
    }

    getFilteredTransactions() {

        let data = [...this.transactions];

        const keyword =
            this.searchInput.value.toLowerCase();

        const category =
            this.filterCategory.value;

        if(keyword){

            data = data.filter(item =>
                item.title
                .toLowerCase()
                .includes(keyword)
            );
        }

        if(category !== "All"){

            data = data.filter(
                item =>
                item.category === category
            );
        }

        switch(this.sortSelect.value){

            case "amountHigh":
                data.sort(
                    (a,b)=>
                    b.amount-a.amount
                );
                break;

            case "amountLow":
                data.sort(
                    (a,b)=>
                    a.amount-b.amount
                );
                break;

            case "category":
                data.sort(
                    (a,b)=>
                    a.category.localeCompare(
                        b.category
                    )
                );
                break;
        }

        return data;
    }

    renderTransactions() {

        const data =
            this.getFilteredTransactions();

        this.transactionList.innerHTML = "";

        data.forEach(item => {

            const div =
                document.createElement("div");

            div.className =
                "transaction-item";

            if(item.amount > 500000){

                div.classList.add(
                    "high-expense"
                );
            }

            div.innerHTML = `
                <div class="transaction-left">
                    <h4>${item.title}</h4>
                    <small>
                        ${item.category}
                        •
                        ${item.date}
                    </small>
                </div>

                <div class="transaction-right">

                    <span
                    class="transaction-amount">
                    Rp ${item.amount.toLocaleString()}
                    </span>

                    <button
                    class="edit-btn">
                    Edit
                    </button>

                    <button
                    class="delete-btn">
                    Delete
                    </button>

                </div>
            `;

            div.querySelector(
                ".edit-btn"
            ).addEventListener(
                "click",
                () =>
                this.editTransaction(
                    item.id
                )
            );

            div.querySelector(
                ".delete-btn"
            ).addEventListener(
                "click",
                () =>
                this.deleteTransaction(
                    item.id
                )
            );

            this.transactionList.appendChild(
                div
            );
        });

        document.getElementById(
            "historyCount"
        ).textContent =
            `${data.length} Items`;
    }

    renderStats() {

        const total =
            this.transactions.reduce(
                (sum,item)=>
                sum + item.amount,
                0
            );

        const food =
            this.sumCategory("Food");

        const transport =
            this.sumCategory("Transport");

        const fun =
            this.sumCategory("Fun");

        this.totalExpense.textContent =
            `Rp ${total.toLocaleString()}`;

        document.getElementById(
            "foodTotal"
        ).textContent =
            `Rp ${food.toLocaleString()}`;

        document.getElementById(
            "transportTotal"
        ).textContent =
            `Rp ${transport.toLocaleString()}`;

        document.getElementById(
            "funTotal"
        ).textContent =
            `Rp ${fun.toLocaleString()}`;

        document.getElementById(
            "transactionCount"
        ).textContent =
            this.transactions.length;

        this.updateBudgetProgress(total);
    }

    updateBudgetProgress(total) {

        if(!this.budget) return;

        const percent =
            Math.min(
                (total / this.budget) * 100,
                100
            );

        this.progressFill.style.width =
            `${percent}%`;

        this.budgetPercent.textContent =
            `${percent.toFixed(1)}%`;

        if(percent >= 100){

            this.budgetStatus.textContent =
                "🚨 Budget Exceeded";

        }else if(percent >= 80){

            this.budgetStatus.textContent =
                "⚠ Budget Almost Reached";

        }else{

            this.budgetStatus.textContent =
                "✅ Safe";
        }
    }

    sumCategory(category){

        return this.transactions
            .filter(
                item =>
                item.category === category
            )
            .reduce(
                (sum,item)=>
                sum + item.amount,
                0
            );
    }

    renderCharts() {

        const food =
            this.sumCategory("Food");

        const transport =
            this.sumCategory("Transport");

        const fun =
            this.sumCategory("Fun");

        if(this.pieChart){

            this.pieChart.destroy();
        }

        this.pieChart =
            new Chart(
                document.getElementById(
                    "pieChart"
                ),
                {
                    type:"pie",
                    data:{
                        labels:[
                            "Food",
                            "Transport",
                            "Fun"
                        ],
                        datasets:[{
                            data:[
                                food,
                                transport,
                                fun
                            ]
                        }]
                    }
                }
            );

        if(this.barChart){

            this.barChart.destroy();
        }

        this.barChart =
            new Chart(
                document.getElementById(
                    "barChart"
                ),
                {
                    type:"bar",
                    data:{
                        labels:
                        this.transactions.map(
                            t=>t.title
                        ),
                        datasets:[{
                            label:"Expense",
                            data:
                            this.transactions.map(
                                t=>t.amount
                            )
                        }]
                    }
                }
            );
    }

    exportCSV() {

        let csv =
            "Title,Amount,Category,Date\n";

        this.transactions.forEach(
            item => {

            csv +=
            `${item.title},
            ${item.amount},
            ${item.category},
            ${item.date}\n`;
        });

        const blob =
            new Blob(
                [csv],
                {
                    type:"text/csv"
                }
            );

        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;

        a.download =
            "transactions.csv";

        a.click();
    }

    toggleTheme() {

        document.body.classList.toggle(
            "dark"
        );
    }

    render() {

        this.renderTransactions();
        this.renderStats();
        this.renderCharts();

        this.budgetInput.value =
            this.budget;
    }
}

new ExpenseManager();