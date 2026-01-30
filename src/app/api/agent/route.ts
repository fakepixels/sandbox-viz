import { NextRequest, NextResponse } from 'next/server';
import { getDaytona } from '@/lib/daytona';

const SYSTEM_PROMPT = `You are an AI assistant that can execute commands in a sandboxed Linux environment.
When the user asks you to do something, you can run shell commands to accomplish the task.

To execute a command, wrap it in <execute> tags like this:
<execute>ls -la</execute>

You can run multiple commands. After each command executes, you'll see the output.
Always explain what you're doing and show the results to the user.

The sandbox has Python, basic Linux utilities, and network access.`;

// Store conversation history per sandbox (in production, use a proper store)
const conversationHistory: Map<string, Array<{ role: string; content: string }>> = new Map();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, sandboxId, message } = body;

    if (!sandboxId) {
      return NextResponse.json({ error: 'sandboxId is required' }, { status: 400 });
    }

    const daytona = getDaytona();
    const sandbox = await daytona.get(sandboxId);

    switch (action) {
      case 'setup':
        return handleSetup(sandbox);
      case 'status':
        return handleStatus(sandbox);
      case 'message':
        return handleMessage(sandbox, sandboxId, message);
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('Agent API error:', error);
    return NextResponse.json({ error: error.message || 'Agent API error' }, { status: 500 });
  }
}

async function handleSetup(sandbox: any) {
  console.log(`Setting up agent for sandbox ${sandbox.id}, state: ${sandbox.state}`);

  // Auto-start sandbox if not running
  if (sandbox.state !== 'started') {
    console.log('Starting sandbox...');
    try {
      await sandbox.start(60);
      console.log('Sandbox started');
    } catch (err: any) {
      return NextResponse.json({ error: `Failed to start sandbox: ${err.message}` }, { status: 500 });
    }
  }

  // Verify API key exists
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 500 });
  }

  // Clear conversation history for fresh start
  conversationHistory.set(sandbox.id, []);

  return NextResponse.json({
    success: true,
    status: 'running',
    message: 'Agent is ready! You can now chat with Claude to execute tasks in this sandbox.'
  });
}

async function handleStatus(sandbox: any) {
  if (sandbox.state !== 'started') {
    return NextResponse.json({ status: 'sandbox_not_running', message: 'Sandbox is not running' });
  }

  const hasApiKey = !!process.env.ANTHROPIC_API_KEY;
  return NextResponse.json({
    status: hasApiKey ? 'running' : 'not_installed',
    message: hasApiKey ? 'Agent is ready' : 'API key not configured'
  });
}

async function handleMessage(sandbox: any, sandboxId: string, message: string) {
  if (!message) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 500 });
  }

  // Auto-start if needed
  if (sandbox.state !== 'started') {
    try {
      await sandbox.start(60);
    } catch (err: any) {
      return NextResponse.json({ error: `Sandbox not running: ${err.message}` }, { status: 400 });
    }
  }

  // Get or create conversation history
  let history = conversationHistory.get(sandboxId) || [];
  history.push({ role: 'user', content: message });

  // Call Claude
  let response = await callClaude(apiKey, history);
  let responseText = response;

  // Check for commands to execute
  const executeRegex = /<execute>([\s\S]*?)<\/execute>/g;
  let match;
  let iterations = 0;
  const maxIterations = 5;

  while ((match = executeRegex.exec(responseText)) !== null && iterations < maxIterations) {
    const command = match[1].trim();
    console.log(`Executing command: ${command}`);

    try {
      const result = await sandbox.process.executeCommand(command, undefined, undefined, 30);
      const output = result.result || '(no output)';
      const exitCode = result.exitCode;

      // Add execution result to conversation
      const executionResult = `\n\nCommand: ${command}\nExit code: ${exitCode}\nOutput:\n${output}`;
      history.push({ role: 'assistant', content: responseText });
      history.push({ role: 'user', content: `[Command executed]${executionResult}` });

      // Get Claude's follow-up response
      response = await callClaude(apiKey, history);
      responseText = response;
      executeRegex.lastIndex = 0; // Reset regex
    } catch (err: any) {
      responseText += `\n\nError executing command: ${err.message}`;
      break;
    }
    iterations++;
  }

  // Save final response to history
  history.push({ role: 'assistant', content: responseText });
  conversationHistory.set(sandboxId, history.slice(-20)); // Keep last 20 messages

  // Clean up execute tags from final response for display
  const cleanResponse = responseText.replace(/<execute>[\s\S]*?<\/execute>/g, (match) => {
    const cmd = match.replace(/<\/?execute>/g, '').trim();
    return `\`${cmd}\``;
  });

  return NextResponse.json({ response: cleanResponse });
}

async function callClaude(apiKey: string, messages: Array<{ role: string; content: string }>): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content
      }))
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Claude API error: ${error}`);
  }

  const data = await response.json();
  return data.content[0]?.text || 'No response from Claude';
}
