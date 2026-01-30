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

    console.log(`Executing code in sandbox ${id}...`);

    const daytona = getDaytona();
    const sandbox = await daytona.get(id);

    console.log(`Sandbox state: ${sandbox.state}`);

    // Check if sandbox is started
    if (sandbox.state !== 'started') {
      return NextResponse.json(
        { error: `Sandbox is ${sandbox.state}. Please start it first.` },
        { status: 400 }
      );
    }

    // Execute the code
    console.log('Running code...');
    const response = await sandbox.process.codeRun(code);
    console.log('Code execution complete, exit code:', response.exitCode);

    return NextResponse.json({
      output: response.result,
      exitCode: response.exitCode,
    });
  } catch (error: any) {
    console.error('Error executing code:', error);

    // Try to extract the most useful error message
    const errorMsg = error.response?.data?.message
      || error.response?.data?.error
      || error.message
      || 'Failed to execute code';

    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}
