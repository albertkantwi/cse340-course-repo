


import db from './db.js'

// Retrieve all service projects
const getAllProjects = async () => {
    const query = `
        SELECT
            project.project_id,
            project.organization_id,
            project.title,
            project.description,
            project.location,
            project.project_date,
            organization.name AS organization_name
        FROM public.project
        JOIN public.organization
        ON project.organization_id = organization.organization_id;
    `;

    const result = await db.query(query);

    return result.rows;
}

// Retrieve one service project by ID
const getProjectById = async (projectId) => {
    const query = `
        SELECT
            project.project_id,
            project.organization_id,
            project.title,
            project.description,
            project.location,
            project.project_date,
            organization.name AS organization_name
        FROM public.project
        JOIN public.organization
        ON project.organization_id = organization.organization_id
        WHERE project.project_id = $1;
    `;

    const result = await db.query(query, [projectId]);

    return result.rows[0];
}

const createProject = async (title, description, location, date, organizationId) => {
    const query = `
      INSERT INTO project (title, description, location, date, organization_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING project_id;
    `;

    const queryParams = [title, description, location, date, organizationId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create project');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new project with ID:', result.rows[0].project_id);
    }

    return result.rows[0].project_id;
}

export { getAllProjects, getProjectById, createProject };
