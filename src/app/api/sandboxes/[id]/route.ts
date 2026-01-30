import { NextRequest, NextResponse } from 'next/server';
import { getDaytona } from '@/lib/daytona';

// GET /api/sandboxes/[id] - Get sandbox details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const daytona = getDaytona();
    const sandbox = await daytona.get(id);

    return NextResponse.json({
      sandbox: {
        id: sandbox.id,
        name: sandbox.id.slice(0, 8),
        status: sandbox.state === 'started' ? 'running' : sandbox.state === 'stopped' ? 'paused' : sandbox.state,
      },
    });
  } catch (error: any) {
    console.error('Error getting sandbox:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get sandbox' },
      { status: 500 }
    );
  }
}

// DELETE /api/sandboxes/[id] - Delete a sandbox
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const daytona = getDaytona();
    const sandbox = await daytona.get(id);
    await daytona.delete(sandbox);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting sandbox:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete sandbox' },
      { status: 500 }
    );
  }
}
