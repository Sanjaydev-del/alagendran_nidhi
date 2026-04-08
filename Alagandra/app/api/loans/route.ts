import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export async function POST(request: Request) {
  const prisma = new PrismaClient();
  
  try {
    const data = await request.json();
    const { customerId, schemeType, groupId, interestRate, penalRate, loanLimit, items } = data;

    // Validate
    if (!customerId || !items || items.length === 0) {
      return NextResponse.json({ error: 'Missing customer or jewel items' }, { status: 400 });
    }

    // Since we don't have active session auth bindings in the raw API, we'll assign to our main branch for the demo.
    // In production, this branch_id comes from NextAuth session token!
    const branch = await prisma.branch.findFirst({ where: { branch_name: 'Main HQ' } });
    if(!branch) return NextResponse.json({ error: 'System error: Missing default branch' }, { status: 500 });

    // Calculate Totals securely
    let totalWeight = 0;
    let totalCaratAmt = 0;
    
    const formattedItems = items.map((i: any) => {
      const gW = parseFloat(i.gross_weight);
      const d = parseFloat(i.deduction);
      const nW = gW - d;
      totalWeight += nW;

      const cA = parseFloat(i.carat || 0); // User inputs carat as amount equivalent
      totalCaratAmt += cA;

      return {
        description: i.description,
        no_of_items: parseInt(i.no_of_items),
        gross_weight: gW,
        deduction: d,
        net_weight: nW,
        carat_amount: cA
      };
    });

    const calculatedLoanAmt = totalWeight * parseFloat(loanLimit);

    // Prisma Transaction
    const loan = await prisma.jewelLoan.create({
      data: {
        loan_number: `JL-${Date.now()}`,
        scheme_type: schemeType,
        group_id: groupId || null,
        interest_rate: parseFloat(interestRate),
        penal_rate: penalRate ? parseFloat(penalRate) : 2.0,
        loan_limit_per_gram: parseFloat(loanLimit),
        
        total_weight_in_grams: totalWeight,
        total_loan_amount: calculatedLoanAmt,
        
        customer_id: customerId,
        branch_id: branch.id,
        status: 'ACTIVE',
        
        items: {
          create: formattedItems
        }
      }
    });

    return NextResponse.json({ success: true, loan_number: loan.loan_number }, { status: 201 });
  } catch (error: any) {
    console.error('API Creation Error:', error);
    return NextResponse.json({ error: 'Database transaction failed.' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
