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
  executableCode: string;
  cpu: number;
  ram: number;
}

const codeSnippets = [
  {
    language: 'python',
    preview: [
      '# Fibonacci sequence',
      'def fib(n):',
      '>>> fib(10) = 55',
      '>>> Complete ✓',
    ],
    full: [
      { text: '# Fibonacci sequence', type: 'comment' as const },
      { text: 'def fib(n):', type: 'code' as const },
      { text: '    if n <= 1: return n', type: 'code' as const },
      { text: '    return fib(n-1) + fib(n-2)', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'for i in range(10):', type: 'code' as const },
      { text: '    print(f"fib({i}) = {fib(i)}")', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> fib(0) = 0', type: 'output' as const },
      { text: '>>> fib(1) = 1', type: 'output' as const },
      { text: '>>> fib(8) = 21', type: 'output' as const },
      { text: '>>> fib(9) = 34', type: 'output' as const },
    ],
    executableCode: `def fib(n):
    if n <= 1: return n
    return fib(n-1) + fib(n-2)

for i in range(10):
    print(f"fib({i}) = {fib(i)}")`,
  },
  {
    language: 'python',
    preview: [
      '# Prime number sieve',
      'primes = sieve(100)',
      '>>> Found 25 primes',
      '>>> [2, 3, 5, 7...]',
    ],
    full: [
      { text: '# Prime number sieve', type: 'comment' as const },
      { text: 'def sieve(n):', type: 'code' as const },
      { text: '    is_prime = [True] * (n+1)', type: 'code' as const },
      { text: '    for i in range(2, int(n**0.5)+1):', type: 'code' as const },
      { text: '        if is_prime[i]:', type: 'code' as const },
      { text: '            for j in range(i*i, n+1, i):', type: 'code' as const },
      { text: '                is_prime[j] = False', type: 'code' as const },
      { text: '    return [i for i in range(2,n+1) if is_prime[i]]', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'primes = sieve(100)', type: 'variable' as const },
      { text: '>>> Found 25 primes under 100', type: 'output' as const },
      { text: '>>> [2, 3, 5, 7, 11, 13...]', type: 'output' as const },
    ],
    executableCode: `def sieve(n):
    is_prime = [True] * (n+1)
    is_prime[0] = is_prime[1] = False
    for i in range(2, int(n**0.5)+1):
        if is_prime[i]:
            for j in range(i*i, n+1, i):
                is_prime[j] = False
    return [i for i in range(2, n+1) if is_prime[i]]

primes = sieve(100)
print(f"Found {len(primes)} primes under 100")
print(f"Primes: {primes}")`,
  },
  {
    language: 'python',
    preview: [
      '# System info scan',
      'import platform',
      '>>> Python 3.11.x',
      '>>> Linux x86_64',
    ],
    full: [
      { text: '# System info scan', type: 'comment' as const },
      { text: 'import platform', type: 'code' as const },
      { text: 'import sys', type: 'code' as const },
      { text: 'import os', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'print(f"Python: {sys.version}")', type: 'code' as const },
      { text: 'print(f"Platform: {platform.system()}")', type: 'code' as const },
      { text: 'print(f"Machine: {platform.machine()}")', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Python 3.11.x', type: 'output' as const },
      { text: '>>> Platform: Linux', type: 'output' as const },
      { text: '>>> Machine: x86_64', type: 'output' as const },
    ],
    executableCode: `import platform
import sys
import os

print(f"Python: {sys.version}")
print(f"Platform: {platform.system()}")
print(f"Machine: {platform.machine()}")
print(f"CPU count: {os.cpu_count()}")`,
  },
  {
    language: 'python',
    preview: [
      '# JSON data transform',
      'data = {"users": [...]}',
      '>>> Parsed 3 users',
      '>>> Filtered: 2 active',
    ],
    full: [
      { text: '# JSON data transform', type: 'comment' as const },
      { text: 'import json', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'data = {', type: 'variable' as const },
      { text: '  "users": [', type: 'string' as const },
      { text: '    {"name": "Alice", "active": True},', type: 'string' as const },
      { text: '    {"name": "Bob", "active": False},', type: 'string' as const },
      { text: '    {"name": "Carol", "active": True}', type: 'string' as const },
      { text: '  ]', type: 'string' as const },
      { text: '}', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Parsed 3 users', type: 'output' as const },
      { text: '>>> Filtered: 2 active', type: 'output' as const },
    ],
    executableCode: `import json

data = {
    "users": [
        {"name": "Alice", "active": True},
        {"name": "Bob", "active": False},
        {"name": "Carol", "active": True}
    ]
}

print(f"Total users: {len(data['users'])}")
active = [u for u in data['users'] if u['active']]
print(f"Active users: {len(active)}")
for user in active:
    print(f"  - {user['name']}")`,
  },
  {
    language: 'python',
    preview: [
      '# Quick sort impl',
      'def quicksort(arr):',
      '>>> Sorted 1000 items',
      '>>> Time: 0.003s',
    ],
    full: [
      { text: '# Quick sort implementation', type: 'comment' as const },
      { text: 'import random, time', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'def quicksort(arr):', type: 'code' as const },
      { text: '    if len(arr) <= 1: return arr', type: 'code' as const },
      { text: '    pivot = arr[len(arr)//2]', type: 'code' as const },
      { text: '    left = [x for x in arr if x < pivot]', type: 'code' as const },
      { text: '    mid = [x for x in arr if x == pivot]', type: 'code' as const },
      { text: '    right = [x for x in arr if x > pivot]', type: 'code' as const },
      { text: '    return quicksort(left) + mid + quicksort(right)', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Sorted 1000 items', type: 'output' as const },
      { text: '>>> Time: 0.003s', type: 'output' as const },
    ],
    executableCode: `import random
import time

def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

arr = [random.randint(1, 1000) for _ in range(1000)]
start = time.time()
sorted_arr = quicksort(arr)
elapsed = time.time() - start

print(f"Sorted {len(arr)} items in {elapsed:.4f}s")
print(f"First 10: {sorted_arr[:10]}")
print(f"Last 10: {sorted_arr[-10:]}")`,
  },
  {
    language: 'python',
    preview: [
      '# HTTP status codes',
      'codes = {200: "OK"...}',
      '>>> 200 -> OK',
      '>>> 404 -> Not Found',
    ],
    full: [
      { text: '# HTTP status codes', type: 'comment' as const },
      { text: 'codes = {', type: 'variable' as const },
      { text: '    200: "OK",', type: 'string' as const },
      { text: '    201: "Created",', type: 'string' as const },
      { text: '    400: "Bad Request",', type: 'string' as const },
      { text: '    404: "Not Found",', type: 'string' as const },
      { text: '    500: "Server Error"', type: 'string' as const },
      { text: '}', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'for code, msg in codes.items():', type: 'code' as const },
      { text: '    print(f"{code} -> {msg}")', type: 'code' as const },
      { text: '>>> 200 -> OK', type: 'output' as const },
      { text: '>>> 404 -> Not Found', type: 'output' as const },
    ],
    executableCode: `codes = {
    200: "OK",
    201: "Created",
    301: "Moved Permanently",
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    500: "Internal Server Error",
    502: "Bad Gateway",
    503: "Service Unavailable"
}

print("HTTP Status Codes:")
for code, msg in codes.items():
    print(f"  {code} -> {msg}")`,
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
    executableCode: snippet.executableCode,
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
    executableCode: '',
    cpu: 0,
    ram: 0,
  };
}

export function resetCounter() {
  sandboxCounter = 0;
}
