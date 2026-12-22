
const prisma = require("./db");

const DEFAULT_CATEGORIES = [
    "Food",
    "Transport",
    "Rent",
    "Utilities",
    "Shopping",
    "Entertainment",
    "Health",
    "Other"
];

async function seedCategories() {
    try {
        const users = await prisma.user.findMany({
            where: {
                categories: {
                    none: {}
                }
            },
            select: {
                id: true
            }
        });

        for (const user of users) {
            await prisma.category.createMany({
                data: DEFAULT_CATEGORIES.map((name) => ({
                    name,
                    userId: user.id
                }))
            });
        }

        console.log(
            `Default categories added for ${users.length} user(s).`
        );
    } catch (error) {
        console.error("Category seeding failed:", error);
        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
}

seedCategories();
