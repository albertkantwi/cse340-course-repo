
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

export {
  getAllCategories,
  getCategoryById,
  getCategoriesByProjectId,
  getProjectsByCategoryId
};

