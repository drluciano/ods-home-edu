/**
 * Grants a role to an existing user, for bootstrapping the first admin locally.
 * After that, admins grant roles in the app at /manage/people.
 *
 *   npm run roles:grant -- someone@example.mil admin
 *
 * The user must have signed in once so their account exists.
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
	const [email, roleName] = process.argv.slice(2);
	if (!email || !roleName) {
		const roles = await prisma.role.findMany({ select: { name: true }, orderBy: { name: 'asc' } });
		console.error('Usage: npm run roles:grant -- <email> <role>');
		console.error(`Roles: ${roles.map((r) => r.name).join(', ')}`);
		process.exit(1);
	}

	const user = await prisma.user.findUnique({ where: { email } });
	if (!user) {
		console.error(`No user with email ${email}. Sign in once first, then run this again.`);
		process.exit(1);
	}
	const role = await prisma.role.findUnique({ where: { name: roleName } });
	if (!role) {
		console.error(`No role named ${roleName}.`);
		process.exit(1);
	}

	await prisma.userRole.upsert({
		where: { userId_roleId: { userId: user.id, roleId: role.id } },
		create: { userId: user.id, roleId: role.id },
		update: {}
	});
	console.log(`Granted ${role.name} to ${email}.`);
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(() => {
		void prisma.$disconnect();
	});
