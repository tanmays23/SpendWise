
function fetchExpenses() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(["Lunch", "Petrol", "Movie"]);
        }, 2000);
    });
}

async function displayExpenses() {
    console.log("Fetching expenses...");

    const expenses = await fetchExpenses();

    console.log("Expenses received:");
    console.log(expenses);
}

displayExpenses();
