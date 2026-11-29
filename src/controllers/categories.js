
import { body, validationResult } from "express-validator";

import {
    getAllCategories,
    getCategoryById,
    getProjectsByCategoryId,
    getCategoriesByProjectId,
    updateCategoryAssignments,
    createCategory,
    updateCategory
} from "../models/categories.js";

import { getProjectById } from "../models/projects.js";

// Category validation rules
const categoryValidation = [
    body("category_name")
        .trim()
        .notEmpty()
        .withMessage("Category name is required.")
        .bail()
        .isLength({ min: 3, max: 100 })
        .withMessage("Category name must be between 3 and 100 characters.")
];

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

// Display the new category form
const showNewCategoryForm = (req, res) => {
    res.render("new-category", {
        title: "Add New Category",
        category: { category_name: "" },
        errors: []
    });
};

// Process the new category form
const processNewCategory = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).render("new-category", {
            title: "Add New Category",
            category: req.body,
            errors: errors.array()
        });
    }

    try {
        const categoryName = req.body.category_name.trim();

        await createCategory(categoryName);

        req.flash("success", "Category created successfully.");

        res.redirect("/categories");
    } catch (error) {
        if (error.code === "23505") {
            return res.status(400).render("new-category", {
                title: "Add New Category",
                category: req.body,
                errors: [{ msg: "This category already exists." }]
            });
        }

        next(error);
    }
};

// Display the edit category form
const showEditCategoryForm = async (req, res, next) => {
    try {
        const categoryId = req.params.id;

        const category = await getCategoryById(categoryId);

        if (!category) {
            return res.status(404).render("404", {
                title: "Category Not Found"
            });
        }

        res.render("edit-category", {
            title: "Edit Category",
            category,
            errors: []
        });
    } catch (error) {
        next(error);
    }
};

// Process the edit category form
const processEditCategory = async (req, res, next) => {
    const categoryId = req.params.id;
    const errors = validationResult(req);

    try {
        const existingCategory = await getCategoryById(categoryId);

        if (!existingCategory) {
            return res.status(404).render("404", {
                title: "Category Not Found"
            });
        }

        if (!errors.isEmpty()) {
            return res.status(400).render("edit-category", {
                title: "Edit Category",
                category: {
                    ...existingCategory,
                    category_name: req.body.category_name
                },
                errors: errors.array()
            });
        }

        const categoryName = req.body.category_name.trim();

        await updateCategory(categoryId, categoryName);

        req.flash("success", "Category updated successfully.");

        res.redirect("/categories");
    } catch (error) {
        if (error.code === "23505") {
            return res.status(400).render("edit-category", {
                title: "Edit Category",
                category: {
                    ...await getCategoryById(categoryId),
                    category_name: req.body.category_name
                },
                errors: [{ msg: "This category already exists." }]
            });
        }

        next(error);
    }
};

export {
    showCategoriesPage,
    showCategoryById,
    showAssignCategoriesForm,
    processAssignCategoriesForm,
    showNewCategoryForm,
    processNewCategory,
    showEditCategoryForm,
    processEditCategory,
    categoryValidation
};
