import SessionWrapper from '@/context/SessionWrapper';
import CohortSignIn from '@/components/portal/CohortSignIn';

// The portal is the only session-gated part of the public site.
// Unauthenticated visitors get the sign-in screen; authenticated users get the application.
export default function PortalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<SessionWrapper unauthenticatedElement={<CohortSignIn />}>
			<>{children}</>
		</SessionWrapper>
	);
}
