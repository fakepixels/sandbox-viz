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
      '# Password Generator',
      'generate_password(16)',
      '>>> xK9#mP2$vL7@nQ4',
      '>>> Strength: Strong',
    ],
    full: [
      { text: '# Secure Password Generator', type: 'comment' as const },
      { text: 'import random', type: 'code' as const },
      { text: 'import string', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'def generate_password(length=16):', type: 'code' as const },
      { text: '    chars = string.ascii_letters', type: 'code' as const },
      { text: '    chars += string.digits + "!@#$%"', type: 'code' as const },
      { text: '    return "".join(random.choices(chars, k=length))', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Generating 5 passwords...', type: 'output' as const },
      { text: '>>> xK9#mP2$vL7@nQ4w', type: 'output' as const },
      { text: '>>> Password strength: Strong', type: 'output' as const },
    ],
    executableCode: `import random
import string

def generate_password(length=16):
    chars = string.ascii_letters + string.digits + "!@#$%^&*"
    return ''.join(random.choices(chars, k=length))

print("=== Secure Password Generator ===")
print()
for i in range(5):
    pwd = generate_password(16)
    print(f"Password {i+1}: {pwd}")
print()
print("All passwords generated with high entropy!")`,
  },
  {
    language: 'python',
    preview: [
      '# Weather Simulator',
      'forecast = get_weather()',
      '>>> Mon: 72°F Sunny',
      '>>> Tue: 68°F Cloudy',
    ],
    full: [
      { text: '# 5-Day Weather Forecast', type: 'comment' as const },
      { text: 'import random', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'conditions = ["Sunny", "Cloudy", "Rainy"]', type: 'code' as const },
      { text: 'days = ["Mon", "Tue", "Wed", "Thu", "Fri"]', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'for day in days:', type: 'code' as const },
      { text: '    temp = random.randint(65, 85)', type: 'code' as const },
      { text: '    cond = random.choice(conditions)', type: 'code' as const },
      { text: '    print(f"{day}: {temp}°F {cond}")', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Mon: 72°F Sunny', type: 'output' as const },
      { text: '>>> Tue: 68°F Cloudy', type: 'output' as const },
    ],
    executableCode: `import random

conditions = ["Sunny", "Partly Cloudy", "Cloudy", "Rainy", "Stormy"]
icons = {"Sunny": "☀️", "Partly Cloudy": "⛅", "Cloudy": "☁️", "Rainy": "🌧️", "Stormy": "⛈️"}
days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

print("=== 5-Day Weather Forecast ===")
print()
for day in days:
    temp = random.randint(65, 85)
    cond = random.choice(conditions)
    icon = icons[cond]
    print(f"{day:12} {temp}°F  {icon} {cond}")
print()
print("Data simulated for demo purposes")`,
  },
  {
    language: 'python',
    preview: [
      '# Stock Ticker',
      'prices = simulate_market()',
      '>>> AAPL: $178.32 (+1.2%)',
      '>>> GOOGL: $141.80 (-0.5%)',
    ],
    full: [
      { text: '# Stock Market Simulator', type: 'comment' as const },
      { text: 'import random', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'stocks = {', type: 'variable' as const },
      { text: '    "AAPL": 178.50,', type: 'string' as const },
      { text: '    "GOOGL": 141.20,', type: 'string' as const },
      { text: '    "MSFT": 378.90,', type: 'string' as const },
      { text: '}', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> AAPL: $178.32 (+1.2%)', type: 'output' as const },
      { text: '>>> GOOGL: $141.80 (-0.5%)', type: 'output' as const },
      { text: '>>> Market: Bullish', type: 'output' as const },
    ],
    executableCode: `import random

stocks = {
    "AAPL": 178.50,
    "GOOGL": 141.20,
    "MSFT": 378.91,
    "AMZN": 178.25,
    "NVDA": 721.33
}

print("=== Live Stock Ticker ===")
print()
total_change = 0
for symbol, base_price in stocks.items():
    change_pct = random.uniform(-3, 3)
    new_price = base_price * (1 + change_pct/100)
    arrow = "↑" if change_pct > 0 else "↓"
    print(f"{symbol:6} {new_price:>8.2f} USD  {arrow} {abs(change_pct):>5.2f}%")
    total_change += change_pct

print()
market = "Bullish 📈" if total_change > 0 else "Bearish 📉"
print(f"Market Sentiment: {market}")`,
  },
  {
    language: 'python',
    preview: [
      '# Todo List Manager',
      'tasks.add("Review PR")',
      '>>> [x] Write tests',
      '>>> [ ] Review PR',
    ],
    full: [
      { text: '# Simple Todo Manager', type: 'comment' as const },
      { text: 'tasks = []', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'def add_task(name, done=False):', type: 'code' as const },
      { text: '    tasks.append({"name": name, "done": done})', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'add_task("Write tests", done=True)', type: 'code' as const },
      { text: 'add_task("Review PR")', type: 'code' as const },
      { text: 'add_task("Deploy to staging")', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> [x] Write tests', type: 'output' as const },
      { text: '>>> [ ] Review PR', type: 'output' as const },
      { text: '>>> [ ] Deploy to staging', type: 'output' as const },
    ],
    executableCode: `tasks = []

def add_task(name, done=False):
    tasks.append({"name": name, "done": done})

def show_tasks():
    for i, task in enumerate(tasks, 1):
        status = "✓" if task["done"] else " "
        print(f"  [{status}] {i}. {task['name']}")

# Add some tasks
add_task("Set up development environment", done=True)
add_task("Write unit tests", done=True)
add_task("Review pull request")
add_task("Deploy to staging")
add_task("Update documentation")

print("=== Project Tasks ===")
print()
show_tasks()
print()
done = sum(1 for t in tasks if t["done"])
print(f"Progress: {done}/{len(tasks)} tasks completed")`,
  },
  {
    language: 'python',
    preview: [
      '# Pi Calculator',
      'pi = calculate_pi(10000)',
      '>>> Iterations: 10000',
      '>>> Pi ≈ 3.14159265',
    ],
    full: [
      { text: '# Monte Carlo Pi Estimation', type: 'comment' as const },
      { text: 'import random', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'def estimate_pi(n):', type: 'code' as const },
      { text: '    inside = 0', type: 'code' as const },
      { text: '    for _ in range(n):', type: 'code' as const },
      { text: '        x, y = random.random(), random.random()', type: 'code' as const },
      { text: '        if x*x + y*y <= 1:', type: 'code' as const },
      { text: '            inside += 1', type: 'code' as const },
      { text: '    return 4 * inside / n', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> Pi ≈ 3.14159265', type: 'output' as const },
      { text: '>>> Actual: 3.14159265', type: 'output' as const },
    ],
    executableCode: `import random
import math

def estimate_pi(iterations):
    inside_circle = 0
    for _ in range(iterations):
        x = random.random()
        y = random.random()
        if x*x + y*y <= 1:
            inside_circle += 1
    return 4 * inside_circle / iterations

print("=== Monte Carlo Pi Estimation ===")
print()
for n in [1000, 10000, 100000]:
    pi_estimate = estimate_pi(n)
    error = abs(pi_estimate - math.pi)
    print(f"Iterations: {n:>6} | Pi ≈ {pi_estimate:.6f} | Error: {error:.6f}")
print()
print(f"Actual Pi: {math.pi:.10f}")`,
  },
  {
    language: 'python',
    preview: [
      '# ASCII Art Generator',
      'print_banner("HELLO")',
      '>>> ╔═══════════╗',
      '>>> ║  HELLO   ║',
    ],
    full: [
      { text: '# ASCII Banner Generator', type: 'comment' as const },
      { text: '', type: 'code' as const },
      { text: 'def banner(text):', type: 'code' as const },
      { text: '    width = len(text) + 4', type: 'code' as const },
      { text: '    print("╔" + "═"*width + "╗")', type: 'code' as const },
      { text: '    print(f"║  {text}  ║")', type: 'code' as const },
      { text: '    print("╚" + "═"*width + "╝")', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: 'banner("DAYTONA")', type: 'code' as const },
      { text: '', type: 'code' as const },
      { text: '>>> ╔═══════════╗', type: 'output' as const },
      { text: '>>> ║  DAYTONA  ║', type: 'output' as const },
      { text: '>>> ╚═══════════╝', type: 'output' as const },
    ],
    executableCode: `def print_banner(text, style="double"):
    width = len(text) + 4
    if style == "double":
        print("╔" + "═" * width + "╗")
        print(f"║  {text}  ║")
        print("╚" + "═" * width + "╝")
    else:
        print("+" + "-" * width + "+")
        print(f"|  {text}  |")
        print("+" + "-" * width + "+")

print("=== ASCII Banner Generator ===")
print()
print_banner("DAYTONA SANDBOX")
print()
print_banner("Code Execution", style="simple")
print()
messages = ["Ready", "Running", "Complete"]
for msg in messages:
    print_banner(msg)
    print()`,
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
