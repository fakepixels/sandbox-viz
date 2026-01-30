import { NextResponse } from 'next/server';
import { getDaytona } from '@/lib/daytona';

// GET /api/sandboxes - List all sandboxes
export async function GET() {
  try {
    const daytona = getDaytona();
    const result = await daytona.list();

    const sandboxes = result.items.map((sandbox: any) => ({
      id: sandbox.id,
      name: sandbox.id.slice(0, 8),
      status: sandbox.state === 'started' ? 'running' : sandbox.state === 'stopped' ? 'paused' : sandbox.state,
      createdAt: sandbox.createdAt,
      cpu: sandbox.resources?.cpuCount || 1,
      memory: sandbox.resources?.memoryMB || 1024,
    }));

    return NextResponse.json({ sandboxes });
  } catch (error: any) {
    console.error('Error listing sandboxes:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list sandboxes' },
      { status: 500 }
    );
  }
}

// POST /api/sandboxes - Create a new sandbox
export async function POST() {
  try {
    const daytona = getDaytona();

    const sandbox = await daytona.create({
      language: 'javascript', // Use Node.js for OpenClaw agent support
    });

    return NextResponse.json({
      sandbox: {
        id: sandbox.id,
        name: sandbox.id.slice(0, 8),
        status: 'running',
      },
    });
  } catch (error: any) {
    console.error('Error creating sandbox:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create sandbox' },
      { status: 500 }
    );
  }
}
