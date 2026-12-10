
const db = require("../config/db");

// ============================================
// ADMIN UPDATE MODEL
// Handles Admin Updates database operations
// ============================================

// 1. Get all active employees who can receive updates
const getActiveEmployeesForUpdates = async (connection) => {
    const [rows] = await connection.execute(
        `SELECT
            e.id,
            e.name,
            e.email,
            ed.employee_code AS employeeCode
         FROM employees e
         INNER JOIN employee_details ed
            ON e.id = ed.employee_id
         WHERE e.role = 'employee'
           AND e.status = 'active'
           AND ed.employee_code IS NOT NULL
           AND ed.employee_code != ''
         ORDER BY e.name ASC`
    );

    return rows;
};
// 2. Find one active employee using employee code
const getActiveEmployeeByCode = async (
    connection,
    employeeCode
) => {
    const [rows] = await connection.execute(
        `SELECT
            e.id,
            e.name,
            e.email,
            ed.employee_code AS employeeCode
         FROM employees e
         INNER JOIN employee_details ed
            ON e.id = ed.employee_id
         WHERE ed.employee_code = ?
           AND e.role = 'employee'
           AND e.status = 'active'
         LIMIT 1`,
        [employeeCode]
    );

    return rows[0] || null;
};

// 3. Create Admin Update and recipient records
const createAdminUpdate = async ({
    title,
    message,
    category,
    occasion = null,
    imagePath = null,
    recipientType,
    employeeCode = null,
    createdBy
}) => {

    const connection = await db.promise().getConnection();

    try {
        // Start transaction
        await connection.beginTransaction();

        let recipients = [];

        // Determine recipients
        if (recipientType === "all") {

            recipients = await getActiveEmployeesForUpdates(
                connection
            );

        } else if (recipientType === "individual") {

            const employee = await getActiveEmployeeByCode(
                connection,
                employeeCode
            );

            if (!employee) {
                throw new Error("Active employee not found.");
            }

            recipients = [employee];

        } else {
            throw new Error("Invalid recipient type.");
        }

        // Ensure at least one employee exists
        if (recipients.length === 0) {
            throw new Error(
                "No active employees available to receive this update."
            );
        }

        // Insert Admin Update
        const [updateResult] = await connection.execute(
            `INSERT INTO admin_updates
            (
                title,
                message,
                category,
                occasion,
                image_path,
                recipient_type,
                created_by
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                title,
                message,
                category,
                occasion,
                imagePath,
                recipientType,
                String(createdBy)
            ]
        );

        const updateId = updateResult.insertId;

        // Insert recipient records
        for (const employee of recipients) {

            await connection.execute(
                `INSERT INTO admin_update_recipients
                (
                    update_id,
                    employee_code
                )
                VALUES (?, ?)`,
                [
                    updateId,
                    employee.employeeCode
                ]
            );
        }

        // Commit transaction
        await connection.commit();

        return {
            id: updateId,
            title,
            message,
            category,
            occasion,
            imagePath,
            recipientType,
            createdBy,
          recipients: recipients.map((employee) => ({
    employeeCode: employee.employeeCode,
    name: employee.name,
    email: employee.email
}))
        };

    } catch (error) {

        // Roll back if any database operation fails
        await connection.rollback();

        throw error;

    } finally {

        // Release connection
        connection.release();
    }
};

// Export Model functions
module.exports = {
    getActiveEmployeesForUpdates,
    getActiveEmployeeByCode,
    createAdminUpdate
};
