import DesktopBackgroundDecoration from '@/components/common/DesktopBackgroundDecoration';
import ReactQueryClientProvider from '@/components/common/ReactQueryClientProvider';
import ToastContainerWrapper from '@/components/common/ToastContainerWrapper';
import SessionWrapper from '@/context/SessionWrapper';
import Splash from '@/components/splash/Splash';

/**
 * Session-gated shell for the original Primus app pages (dashboard, tabs).
 * Unauthenticated visitors see the Primus splash / sign in.
 */
export default function AppShell({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<SessionWrapper unauthenticatedElement={<Splash />}>
			<ReactQueryClientProvider>
				<>
					<DesktopBackgroundDecoration />
					{children}
					<ToastContainerWrapper />
				</>
			</ReactQueryClientProvider>
		</SessionWrapper>
	);
}
