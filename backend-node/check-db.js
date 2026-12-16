
const prisma = require("./db");

async function checkDatabase() {
    try {
        const tables = await prisma.$queryRawUnsafe(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
        `);

        console.log("Database tables:");
        console.log(tables);

        const expenseCount = await prisma.expense.count();

        console.log("Existing expense records:", expenseCount);

    } catch (error) {
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

checkDatabase();
