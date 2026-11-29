
import {
    getAllCategories,
    getCategoryById,
    getProjectsByCategoryId
} from "../models/categories.js";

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

export { showCategoriesPage, showCategoryById };
