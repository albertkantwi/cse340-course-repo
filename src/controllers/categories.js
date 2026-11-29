
import {
    getAllCategories,
    getCategoryById,
    getProjectsByCategoryId,
    getCategoriesByProjectId,
    updateCategoryAssignments
} from "../models/categories.js";

import { getProjectById } from "../models/projects.js";

// Display all categories
const showCategoriesPage = async (req, res, next) => {
    try {
        const categories = await getAllCategories();

        res.render("categories", {
            title: "Service Categories",
            categories
        });
    } catch (error) {
        next(error);
    }
};

// Display one category and its projects
const showCategoryById = async (req, res, next) => {
    try {
        const categoryId = req.params.id;

        const category = await getCategoryById(categoryId);

        if (!category) {
            return res.status(404).render("404", {
                title: "Category Not Found"
            });
        }

        const projects = await getProjectsByCategoryId(categoryId);

        res.render("category", {
            title: category.category_name,
            category,
            projects
        });
    } catch (error) {
        next(error);
    }
};

// Display the form for assigning categories
const showAssignCategoriesForm = async (req, res, next) => {
    try {
        const projectId = req.params.projectId;

        const projectDetails = await getProjectById(projectId);

        if (!projectDetails) {
            return res.status(404).render("404", {
                title: "Project Not Found"
            });
        }

        const categories = await getAllCategories();

        const assignedCategories = await getCategoriesByProjectId(projectId);

        res.render("assign-categories", {
            title: "Assign Categories to Project",
            projectId,
            projectDetails,
            categories,
            assignedCategories
        });
    } catch (error) {
        next(error);
    }
};

// Process the category assignment form
const processAssignCategoriesForm = async (req, res, next) => {
    try {
        const projectId = req.params.projectId;

        const selectedCategoryIds = req.body.categoryIds || [];

        const categoryIdsArray = Array.isArray(selectedCategoryIds)
            ? selectedCategoryIds
            : [selectedCategoryIds];

        await updateCategoryAssignments(projectId, categoryIdsArray);

        req.flash("success", "Categories updated successfully.");

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

export {
    showCategoriesPage,
    showCategoryById,
    showAssignCategoriesForm,
    processAssignCategoriesForm
};
