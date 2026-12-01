
const projectModel = require("../models/projectModel");

// ==========================================
// 1. GET ALL PROJECTS
// ==========================================
const getAllProjects = async (req, res, next) => {
    try {
        const projects = await projectModel.getAllProjects();

        return res.status(200).json({
            message: "Projects fetched successfully",
            projects
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// 2. GET PROJECT BY ID
// ==========================================
const getProjectById = async (req, res, next) => {
    try {
        const { projectId } = req.params;

        const project = await projectModel.getProjectById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        return res.status(200).json({
            message: "Project fetched successfully",
            project
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// 3. CREATE PROJECT
// ==========================================
const createProject = async (req, res, next) => {
    try {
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
        } = req.body;

        if (!project_name || !project_name.trim()) {
            return res.status(400).json({
                message: "Project name is required"
            });
        }

        if (duration !== undefined &&
            (!Number.isInteger(Number(duration)) || Number(duration) < 0)) {
            return res.status(400).json({
                message: "Estimated hours must be a non-negative whole number"
            });
        }

        const project = await projectModel.createProject({
            project_name: project_name.trim(),
            requirement_category,
            description,
            technologies,
            frontend_technology,
            backend_technology,
            database_technology,
            client_name,
            duration: duration === undefined ? 0 : Number(duration),
            start_date,
            end_date,
            status,
            created_by: req.user.id
        });

        return res.status(201).json({
            message: "Project created successfully",
            project
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// 4. UPDATE PROJECT
// ==========================================
const updateProject = async (req, res, next) => {
    try {
        const { projectId } = req.params;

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
        } = req.body;

        if (!project_name || !project_name.trim()) {
            return res.status(400).json({
                message: "Project name is required"
            });
        }

        if (duration !== undefined &&
            (!Number.isInteger(Number(duration)) || Number(duration) < 0)) {
            return res.status(400).json({
                message: "Estimated hours must be a non-negative whole number"
            });
        }

        const project = await projectModel.updateProject(projectId, {
            project_name: project_name.trim(),
            requirement_category,
            description,
            technologies,
            frontend_technology,
            backend_technology,
            database_technology,
            client_name,
            duration: duration === undefined ? 0 : Number(duration),
            start_date,
            end_date,
            status
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        return res.status(200).json({
            message: "Project updated successfully",
            project
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// 5. DELETE PROJECT
// ==========================================
const deleteProject = async (req, res, next) => {
    try {
        const { projectId } = req.params;

        const isDeleted = await projectModel.deleteProject(projectId);

        if (!isDeleted) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        return res.status(200).json({
            message: "Project deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================
module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};
