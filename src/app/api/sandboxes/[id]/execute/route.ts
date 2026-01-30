import { NextRequest, NextResponse } from 'next/server';
import { getDaytona } from '@/lib/daytona';

// POST /api/sandboxes/[id]/execute - Execute code in sandbox
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { code } = await request.json();

    const daytona = getDaytona();
    const sandbox = await daytona.get(id);

    // Execute the code
    const response = await sandbox.process.codeRun(code);

    return NextResponse.json({
      output: response.result,
      exitCode: response.exitCode,
    });
  } catch (error: any) {
    console.error('Error executing code:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to execute code' },
      { status: 500 }
    );
  }
}
