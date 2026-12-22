
const prisma = require("../db");
const asyncHandler = require("../middleware/asyncHandler");

// Get all categories belonging to the logged-in user
const getCategories = asyncHandler(async (req, res) => {
    const categories = await prisma.category.findMany({
        where: {
            userId: req.user.userId
        },
        orderBy: {
            name: "asc"
        }
    });

    res.status(200).json({
        success: true,
        count: categories.length,
        data: categories
    });
});

// Create a category
const createCategory = asyncHandler(async (req, res) => {
    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            success: false,
            message: "Category name is required"
        });
    }

    const normalizedName = name.trim();

    if (normalizedName.length > 40) {
        return res.status(400).json({
            success: false,
            message: "Category name must not exceed 40 characters"
        });
    }

    const existingCategory = await prisma.category.findFirst({
        where: {
            userId: req.user.userId,
            name: {
                equals: normalizedName,
                mode: "insensitive"
            }
        }
    });

    if (existingCategory) {
        return res.status(409).json({
            success: false,
            message: "This category already exists"
        });
    }

    const category = await prisma.category.create({
        data: {
            name: normalizedName,
            userId: req.user.userId
        }
    });

    res.status(201).json({
        success: true,
        message: "Category created successfully",
        data: category
    });
});

// Rename a category and update its related expenses and budgets
const updateCategory = asyncHandler(async (req, res) => {
    const categoryId = Number(req.params.id);
    const { name } = req.body;
    const userId = req.user.userId;

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid category ID"
        });
    }

    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            success: false,
            message: "Category name is required"
        });
    }

    const normalizedName = name.trim();

    if (normalizedName.length > 40) {
        return res.status(400).json({
            success: false,
            message: "Category name must not exceed 40 characters"
        });
    }

    const category = await prisma.category.findFirst({
        where: {
            id: categoryId,
            userId
        }
    });

    if (!category) {
        return res.status(404).json({
            success: false,
            message: "Category not found"
        });
    }

    const duplicate = await prisma.category.findFirst({
        where: {
            userId,
            id: {
                not: categoryId
            },
            name: {
                equals: normalizedName,
                mode: "insensitive"
            }
        }
    });

    if (duplicate) {
        return res.status(409).json({
            success: false,
            message: "This category already exists"
        });
    }

    // Avoid conflicts with the unique budget constraint.
    if (category.name !== normalizedName) {
        const existingBudget = await prisma.budget.findFirst({
            where: {
                userId,
                category: normalizedName
            }
        });

        if (existingBudget) {
            return res.status(409).json({
                success: false,
                message:
                    "A budget already exists with this category name. Update that budget before renaming."
            });
        }
    }

    const updatedCategory = await prisma.$transaction(async (tx) => {
        // Update existing expenses using the old category name.
        await tx.expense.updateMany({
            where: {
                userId,
                category: category.name
            },
            data: {
                category: normalizedName
            }
        });

        // Update existing budgets using the old category name.
        await tx.budget.updateMany({
            where: {
                userId,
                category: category.name
            },
            data: {
                category: normalizedName
            }
        });

        // Finally update the category itself.
        return tx.category.update({
            where: {
                id: categoryId
            },
            data: {
                name: normalizedName
            }
        });
    });

    res.status(200).json({
        success: true,
        message: "Category and related records updated successfully",
        data: updatedCategory
    });
});

// Delete a category only when it is not being used
const deleteCategory = asyncHandler(async (req, res) => {
    const categoryId = Number(req.params.id);
    const userId = req.user.userId;

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid category ID"
        });
    }

    const category = await prisma.category.findFirst({
        where: {
            id: categoryId,
            userId
        }
    });

    if (!category) {
        return res.status(404).json({
            success: false,
            message: "Category not found"
        });
    }

    const [expenseCount, budgetCount] = await Promise.all([
        prisma.expense.count({
            where: {
                userId,
                category: category.name
            }
        }),
        prisma.budget.count({
            where: {
                userId,
                category: category.name
            }
        })
    ]);

    if (expenseCount > 0 || budgetCount > 0) {
        return res.status(409).json({
            success: false,
            message: `Cannot delete "${category.name}" because it is used by ${expenseCount} expense(s) and ${budgetCount} budget(s). Rename it or update those records first.`
        });
    }

    await prisma.category.delete({
        where: {
            id: categoryId
        }
    });

    res.status(200).json({
        success: true,
        message: "Category deleted successfully"
    });
});

module.exports = {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
};
