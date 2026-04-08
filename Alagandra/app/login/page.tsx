import { PrismaClient } from "@prisma/client";
import LoginForm from "./LoginForm";

// Use standard Node.js server to fetch branches for the dropdown
export default async function LoginPage() {
  const prisma = new PrismaClient();
  const branches = await prisma.branch.findMany({
    select: { id: true, branch_name: true }
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0fdf4', fontFamily: 'inherit' }}>
      <LoginForm branches={branches} />
    </div>
  );
}
