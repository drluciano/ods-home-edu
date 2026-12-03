import { redirect } from 'next/navigation';

// The list of back ends a person can open lives on their portal page.
export default function ManageIndex() {
	redirect('/portal');
}
