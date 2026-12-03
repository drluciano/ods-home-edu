// Any routes under this path will be protected by the authMiddleware function.
// This is useful for protecting routes that require authentication.
export const protectedRoutePrefix = '/api/protected';

export const routes = {
	healthcheck: '/api/healthcheck',
	authError: '/auth/error',
	sampleData: '/api/protected/sample-data',
	deleteAccount: '/api/protected/delete-account',
	lastSession: '/api/protected/last-session',
	applications: '/api/protected/applications',
	problems: '/api/protected/problems',
	withdrawProblem: (reference: string) => `/api/protected/problems/${encodeURIComponent(reference)}/withdraw`,
	manageProblem: (reference: string) => `/api/protected/manage/problems/${encodeURIComponent(reference)}`,
	manageApplication: (reference: string) => `/api/protected/manage/applications/${encodeURIComponent(reference)}`,
	manageCohorts: '/api/protected/manage/cohorts',
	manageCohort: (id: string) => `/api/protected/manage/cohorts/${encodeURIComponent(id)}`,
	manageProducts: '/api/protected/manage/products',
	manageProduct: (id: string) => `/api/protected/manage/products/${encodeURIComponent(id)}`,
	managePeople: '/api/protected/manage/people'
};
