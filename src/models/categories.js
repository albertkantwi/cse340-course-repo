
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

const assignCategoryToProject = async(categoryId, projectId) => {
    const query = `
        INSERT INTO project_category (category_id, project_id)
        VALUES ($1, $2);
    `;

    await db.query(query, [categoryId, projectId]);
}

const updateCategoryAssignments = async(projectId, categoryIds) => {
    // First, remove existing category assignments for the project
    const deleteQuery = `
        DELETE FROM project_category
        WHERE project_id = $1;
    `;
    await db.query(deleteQuery, [projectId]);

    // Next, add the new category assignments
    for (const categoryId of categoryIds) {
        await assignCategoryToProject(categoryId, projectId);
    }
}

export {
  getAllCategories,
  getCategoryById,
  getCategoriesByProjectId,
  getProjectsByCategoryId,
  assignCategoryToProject,
  updateCategoryAssignments
};

