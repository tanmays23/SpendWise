
const expenses = [
    {
        title: "Lunch",
        amount: 250,
        category: "Food",
        paymentMethod: "UPI"
    },
    {
        title: "Petrol",
        amount: 500,
        category: "Travel",
        paymentMethod: "Card"
    },
    {
        title: "Movie",
        amount: 300,
        category: "Entertainment",
        paymentMethod: "UPI"
    }
];

console.log(expenses);
console.log(expenses[0].title);
console.log(expenses[1].amount);
console.log(expenses.length);
function calculateTotal(expenses) {
    let total = 0;

    for (let i = 0; i < expenses.length; i++) {
        total = total + expenses[i].amount;
    }

    return total;
}

const totalSpent = calculateTotal(expenses);

console.log("Total Spending:", totalSpent);

function calculateCategoryTotal(expenses, category) {
    let total = 0;

    for (let i = 0; i < expenses.length; i++) {
        if (expenses[i].category === category) {
            total = total + expenses[i].amount;
        }
    }

    return total;
}

console.log("Food Spending:", calculateCategoryTotal(expenses, "Food"));
console.log("Travel Spending:", calculateCategoryTotal(expenses, "Travel"));
console.log("Entertainment Spending:", calculateCategoryTotal(expenses, "Entertainment"));
