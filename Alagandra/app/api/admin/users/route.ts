import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { auth } from '@/auth';

export async function GET(request: Request) {
  const session = await auth();
  
  if (!session || !session.user || ((session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const prisma = new PrismaClient();
  
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        user_id: true,
        name: true,
        email: true,
        role: true,
        branch_id: true,
      },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json({ users }, { status: 200 });
  } catch (error) {
    console.error('Users Error:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
