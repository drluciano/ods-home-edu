type ModalProps = {
	showModal: boolean;
	children: React.ReactNode;
	/** Width classes. Defaults to the original narrow modal. */
	widthClass?: string;
};

export default function Modal(props: Readonly<ModalProps>) {
	const { showModal, children, widthClass = 'max-w-90-percent lg:max-w-lg-breakpoint' } = props;
	return (
		<div
			className={`fixed overflow-auto mx-auto top-1/2 -translate-y-1/2 inset-x-0 z-50 h-fit ${widthClass} max-h-90-percent transition-all duration-500 ease-in-out ${showModal ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
			title='modal'
		>
			{ showModal && children }
		</div>
	);
}
