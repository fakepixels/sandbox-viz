import { NextRequest, NextResponse } from 'next/server';
import { getDaytona } from '@/lib/daytona';

// POST /api/sandboxes/[id]/start - Start a sandbox
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    console.log(`Starting sandbox ${id}...`);

    const daytona = getDaytona();
    const sandbox = await daytona.get(id);

    console.log(`Current sandbox state: ${sandbox.state}`);

    if (sandbox.state !== 'started') {
      await sandbox.start(60);
      console.log('Sandbox started successfully');
    } else {
      console.log('Sandbox is already started');
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error starting sandbox:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to start sandbox' },
      { status: 500 }
    );
  }
}
