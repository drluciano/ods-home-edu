export default function SiteTemplate({ children }: Readonly<{ children: React.ReactNode }>) {
	return <div className='animate-ods-page motion-reduce:animate-none'>{children}</div>;
}
