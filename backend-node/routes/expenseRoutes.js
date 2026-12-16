
const express = require("express");
const validateExpense = require("../middleware/validateExpense");

const {
    getAllExpenses,
    getExpenseById,
    createExpense,
    updateExpense,
    patchExpense,
    deleteExpense
} = require("../controllers/expenseController");

const {
    getDashboard
} = require("../controllers/dashboardController");

const router = express.Router();

// Dashboard route — keep this before /:id
router.get("/dashboard", getDashboard);

router.get("/", getAllExpenses);
router.get("/:id", getExpenseById);

router.post("/", validateExpense(), createExpense);
router.put("/:id", validateExpense(), updateExpense);
router.patch("/:id", validateExpense({ partial: true }), patchExpense);
router.delete("/:id", deleteExpense);

module.exports = router;
