
const db = require("../config/db");

// ==========================================
// 1. GET ALL PROJECTS
// ==========================================
const getAllProjects = async () => {
    const [rows] = await db.promise().execute(
        `SELECT
            p.*,
            a.name AS admin_name
         FROM projects p
         LEFT JOIN admins a ON p.created_by = a.id
         ORDER BY p.created_at DESC`
    );

    return rows;
};

// ==========================================
// 2. GET PROJECT BY ID
// ==========================================
const getProjectById = async (projectId) => {
    const [rows] = await db.promise().execute(
        `SELECT
            p.*,
            a.name AS admin_name
         FROM projects p
         LEFT JOIN admins a ON p.created_by = a.id
         WHERE p.id = ?`,
        [projectId]
    );

    return rows[0];
};

// ==========================================
// 3. CREATE PROJECT
// ==========================================
const createProject = async (projectData) => {
    const {
        project_name,
        requirement_category,
        description,
        technologies,
        frontend_technology,
        backend_technology,
        database_technology,
        client_name,
        duration,
        start_date,
        end_date,
        status,
        created_by
    } = projectData;

    const [result] = await db.promise().execute(
        `INSERT INTO projects (
            project_name,
            requirement_category,
            description,
            technologies,
            frontend_technology,
            backend_technology,
            database_technology,
            client_name,
            duration,
            start_date,
            end_date,
            status,
            created_by
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            project_name,
            requirement_category || null,
            description || null,
            technologies || null,
            frontend_technology || null,
            backend_technology || null,
            database_technology || null,
            client_name || null,
            duration ?? 0,
            start_date || null,
            end_date || null,
            status || "Planning",
            created_by
        ]
    );

    return getProjectById(result.insertId);
};

// ==========================================
// 4. UPDATE PROJECT
// ==========================================
const updateProject = async (projectId, projectData) => {
    const {
        project_name,
        requirement_category,
        description,
        technologies,
        frontend_technology,
        backend_technology,
        database_technology,
        client_name,
        duration,
        start_date,
        end_date,
        status
    } = projectData;

    const [result] = await db.promise().execute(
        `UPDATE projects
         SET
            project_name = ?,
            requirement_category = ?,
            description = ?,
            technologies = ?,
            frontend_technology = ?,
            backend_technology = ?,
            database_technology = ?,
            client_name = ?,
            duration = ?,
            start_date = ?,
            end_date = ?,
            status = ?
         WHERE id = ?`,
        [
            project_name,
            requirement_category || null,
            description || null,
            technologies || null,
            frontend_technology || null,
            backend_technology || null,
            database_technology || null,
            client_name || null,
            duration ?? 0,
            start_date || null,
            end_date || null,
            status || "Planning",
            projectId
        ]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return getProjectById(projectId);
};

// ==========================================
// 5. DELETE PROJECT
// ==========================================
const deleteProject = async (projectId) => {
    const [result] = await db.promise().execute(
        "DELETE FROM projects WHERE id = ?",
        [projectId]
    );

    return result.affectedRows > 0;
};

// ==========================================
// EXPORT MODEL FUNCTIONS
// ==========================================
module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};
