

import db from "./db.js";

// Retrieve all categories
async function getAllCategories() {
    const sql = `
        SELECT *
        FROM public.category
        ORDER BY category_name ASC
    `;

    const result = await db.query(sql);
    return result.rows;
}

// Retrieve one category using its ID
async function getCategoryById(categoryId) {
    const sql = `
        SELECT *
        FROM public.category
        WHERE category_id = $1
    `;

    const result = await db.query(sql, [categoryId]);
    return result.rows[0];
}

// Retrieve all categories belonging to a service project
async function getCategoriesByProjectId(projectId) {
    const sql = `
        SELECT c.category_id, c.category_name
        FROM public.category AS c
        INNER JOIN public.project_category AS pc
            ON c.category_id = pc.category_id
        WHERE pc.project_id = $1
        ORDER BY c.category_name ASC
    `;

    const result = await db.query(sql, [projectId]);
    return result.rows;
}

// Retrieve all service projects belonging to a category
async function getProjectsByCategoryId(categoryId) {
    const sql = `
        SELECT p.*
        FROM public.project AS p
        INNER JOIN public.project_category AS pc
            ON p.project_id = pc.project_id
        WHERE pc.category_id = $1
        ORDER BY p.project_date ASC
    `;

    const result = await db.query(sql, [categoryId]);
    return result.rows;
}

// Assign a category to a project
const assignCategoryToProject = async (categoryId, projectId) => {
    const query = `
        INSERT INTO public.project_category (category_id, project_id)
        VALUES ($1, $2);
    `;

    await db.query(query, [categoryId, projectId]);
};

// Update category assignments for a project
const updateCategoryAssignments = async (projectId, categoryIds) => {
    const deleteQuery = `
        DELETE FROM public.project_category
        WHERE project_id = $1;
    `;

    await db.query(deleteQuery, [projectId]);

    for (const categoryId of categoryIds) {
        await assignCategoryToProject(categoryId, projectId);
    }
};

// Create a new category
async function createCategory(categoryName) {
    const sql = `
        INSERT INTO public.category (category_name)
        VALUES ($1)
        RETURNING *
    `;

    const result = await db.query(sql, [categoryName]);
    return result.rows[0];
}

// Update an existing category
async function updateCategory(categoryId, categoryName) {
    const sql = `
        UPDATE public.category
        SET category_name = $1
        WHERE category_id = $2
        RETURNING *
    `;

    const result = await db.query(sql, [categoryName, categoryId]);
    return result.rows[0];
}

export {
    getAllCategories,
    getCategoryById,
    getCategoriesByProjectId,
    getProjectsByCategoryId,
    assignCategoryToProject,
    updateCategoryAssignments,
    createCategory,
    updateCategory
};
