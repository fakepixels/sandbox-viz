export interface CodeLine {
  text: string;
  type: 'comment' | 'code' | 'output' | 'variable' | 'string';
}

export interface SandboxData {
  id: number;
  name: string;
  status: 'running' | 'paused' | 'empty';
  language: string;
  codePreview: string[];
  fullCode: CodeLine[];
  cpu: number;
  ram: number;
}

const codeSnippets = [
  {
    language: 'typescript',
    preview: [
      '>>> Scanning 284 fi...',
      '>>> Security: 2 iss...',
      '>>> Performance: 5 ...',
      '>>> Types: 12 errors',
    ],
    full: [
      { text: '# Static analysis', type: 'comment' as const },
      { text: 'const lsp = sandbox.createLSP()', type: 'code' as const },
      { text: 'lsp.analyze("./src")', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Scanning 284 files...', type: 'output' as const },
      { text: '>>> Security: 2 issues', type: 'output' as const },
      { text: '>>> Performance: 5 hints', type: 'output' as const },
      { text: '>>> Types: 12 errors', type: 'output' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Report generated ✓', type: 'output' as const },
    ],
  },
  {
    language: 'python',
    preview: [
      '# Training in isola...',
      'sandbox.allocate(gp...',
      '>>> GPU attached',
      'model = load_model(...',
    ],
    full: [
      { text: '# Training in isolated env', type: 'comment' as const },
      { text: 'sandbox.allocate(gpu=1)', type: 'code' as const },
      { text: '>>> GPU attached', type: 'output' as const },
      { text: '', type: 'code' as const },
      { text: 'model = load_model("gpt-mini")', type: 'variable' as const },
      { text: 'model.train(dataset)', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Epoch 1/10 loss: 2.34', type: 'output' as const },
      { text: '>>> Epoch 5/10 loss: 0.89', type: 'output' as const },
      { text: '>>> Epoch 10/10 loss: 0.12', type: 'output' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Accuracy: 94.7%', type: 'output' as const },
      { text: '>>> Model exported ✓', type: 'output' as const },
    ],
  },
  {
    language: 'typescript',
    preview: [
      'const sandbox = awa...',
      '>>> Container isola...',
      'const result = awai...',
      'const data = fetch(...',
    ],
    full: [
      { text: '// Execute untrusted code', type: 'comment' as const },
      { text: 'const sandbox = await daytona.create()', type: 'code' as const },
      { text: '>>> Container isolated', type: 'output' as const },
      { text: '', type: 'code' as const },
      { text: 'const result = await sandbox.exec(`', type: 'code' as const },
      { text: '  const data = fetch(url)', type: 'string' as const },
      { text: '  return process(data)', type: 'string' as const },
      { text: '`)', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Network sandboxed', type: 'output' as const },
      { text: '>>> Result: { status: 200 }', type: 'output' as const },
      { text: '>>> Execution complete ✓', type: 'output' as const },
    ],
  },
  {
    language: 'python',
    preview: [
      'Generate insights',
      'Create visualization',
      '"")',
      '>>> Processing 50k ...',
    ],
    full: [
      { text: '# Running AI agent in sandbox', type: 'comment' as const },
      { text: 'from daytona import Sandbox', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'sandbox = Sandbox.create()', type: 'code' as const },
      { text: '>>> Sandbox ready (73ms)', type: 'output' as const },
      { text: '', type: 'code' as const },
      { text: 'agent.run("""', type: 'code' as const },
      { text: '  Analyze this dataset', type: 'string' as const },
      { text: '  Generate insights', type: 'string' as const },
      { text: '  Create visualization', type: 'string' as const },
      { text: '""")', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Processing 50k rows...', type: 'output' as const },
      { text: '>>> Insights generated', type: 'output' as const },
      { text: '>>> Chart saved ✓', type: 'output' as const },
    ],
  },
  {
    language: 'bash',
    preview: [
      '# Running tests in ...',
      'sandbox.clone("gith...',
      '>>> Cloned (89ms)',
      '',
    ],
    full: [
      { text: '# Running test suite', type: 'comment' as const },
      { text: 'sandbox.clone("github/repo")', type: 'code' as const },
      { text: '>>> Cloned (89ms)', type: 'output' as const },
      { text: '', type: 'code' as const },
      { text: 'sandbox.exec("npm test")', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> auth.test.ts PASS', type: 'output' as const },
      { text: '>>> api.test.ts PASS', type: 'output' as const },
      { text: '>>> db.test.ts PASS', type: 'output' as const },
      { text: '>>> 47/47 passed ✓', type: 'output' as const },
    ],
  },
  {
    language: 'python',
    preview: [
      '# Secure data trans...',
      'sandbox.isolate(net...',
      '>>> Network disabled',
      '',
    ],
    full: [
      { text: '# Secure data transform', type: 'comment' as const },
      { text: 'sandbox.isolate(network=False)', type: 'code' as const },
      { text: '>>> Network disabled', type: 'output' as const },
      { text: '', type: 'code' as const },
      { text: 'df', type: 'variable' as const },
      { text: ' = load_csv(', type: 'code' as const },
      { text: '"sensitive.csv"', type: 'string' as const },
      { text: ')', type: 'code' as const },
      { text: '>>> 100k records loaded', type: 'output' as const },
      { text: '', type: 'code' as const },
      { text: 'clean', type: 'variable' as const },
      { text: ' = df.transform()', type: 'code' as const },
      { text: '>>> PII scrubbed', type: 'output' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Export complete ✓', type: 'output' as const },
    ],
  },
];

let sandboxCounter = 0;

export function createSandbox(status: 'running' | 'paused' = 'running'): SandboxData {
  sandboxCounter++;
  const snippet = codeSnippets[Math.floor(Math.random() * codeSnippets.length)];

  return {
    id: sandboxCounter,
    name: `SBX-${String(sandboxCounter).padStart(3, '0')}`,
    status,
    language: snippet.language,
    codePreview: snippet.preview,
    fullCode: snippet.full,
    cpu: status === 'paused' ? 0 : Math.floor(Math.random() * 30) + 5,
    ram: status === 'paused' ? Math.floor(Math.random() * 200) + 50 : Math.floor(Math.random() * 400) + 100,
  };
}

export function createEmptySandbox(): SandboxData {
  sandboxCounter++;
  return {
    id: sandboxCounter,
    name: `SBX-${String(sandboxCounter).padStart(3, '0')}`,
    status: 'empty',
    language: '',
    codePreview: [],
    fullCode: [],
    cpu: 0,
    ram: 0,
  };
}

export function resetCounter() {
  sandboxCounter = 0;
}
