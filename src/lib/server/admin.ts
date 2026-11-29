import { ApiError } from './errors';

type WithLocals = { locals: App.Locals };

export function isAdmin(event: WithLocals): boolean {
	return event.locals.isAdmin === true;
}

/** Throws 401/403 ApiError unless the request comes from an admin. */
export function requireAdmin(event: WithLocals): void {
	if (!event.locals.user && !event.locals.isAdmin) {
		throw new ApiError(401, 'Authentication required', 'UNAUTHORIZED');
	}
	if (!event.locals.isAdmin) {
		throw new ApiError(403, 'Admin access required', 'FORBIDDEN');
	}
}

/** Throws 401 ApiError unless a user session is present; returns the user id. */
export function requireUser(event: WithLocals): string {
	const id = event.locals.user?.id;
	if (!id) {
		throw new ApiError(401, 'Authentication required', 'UNAUTHORIZED');
	}
	return id;
}
