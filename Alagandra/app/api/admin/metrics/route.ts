import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { auth } from '@/auth'; // Assuming next-auth is set up in "@/auth.ts" or similar

export async function GET(request: Request) {
  const session = await auth();
  
  if (!session || !session.user || ((session.user as any).role !== 'ADMIN' && (session.user as any).role !== 'SUPER_ADMIN')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const prisma = new PrismaClient();
  
  try {
    const totalCustomers = await prisma.customer.count();
    const totalUsers = await prisma.user.count();
    const activeLoans = await prisma.jewelLoan.count({
      where: { status: 'ACTIVE' }
    });
    
    // Calculate total loan amount
    const loans = await prisma.jewelLoan.findMany({
      where: { status: 'ACTIVE' },
      select: { total_loan_amount: true }
    });
    
    const totalLoanAmount = loans.reduce((acc: number, loan: any) => acc + loan.total_loan_amount, 0);

    return NextResponse.json({
      customers: totalCustomers,
      users: totalUsers,
      activeLoans,
      totalLoanAmount
    }, { status: 200 });

  } catch (error) {
    console.error('Metrics Error:', error);
    return NextResponse.json({ error: 'Failed to fetch metrics' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
