// Public origin of this deployment. The same code is deployed to two Vercel
// projects (professional site and the Living World), so the URL comes from
// Vercel's system variable instead of being hard-coded.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = host ? `https://${host}` : "http://localhost:3000";
