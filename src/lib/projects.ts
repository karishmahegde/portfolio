import { getCollection } from 'astro:content';

/** The home page shows this many projects, the lowest `order` first, then
 *  "See more projects" once there are more. */
export const HOME_PROJECT_COUNT = 3;

/** Every project that isn't a draft, in its `order`. */
export async function getProjects() {
  const projects = await getCollection('projects', ({ data }) => !data.draft);
  return projects.sort((a, b) => a.data.order - b.data.order);
}
