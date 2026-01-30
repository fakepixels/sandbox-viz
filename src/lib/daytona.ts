import { Daytona } from '@daytonaio/sdk';

let daytonaClient: Daytona | null = null;

export function getDaytona(): Daytona {
  if (!daytonaClient) {
    daytonaClient = new Daytona({
      apiKey: process.env.DAYTONA_API_KEY!,
      apiUrl: process.env.DAYTONA_API_URL,
    });
  }
  return daytonaClient;
}

// Code snippets to run in sandboxes
export const codeExamples = [
  {
    id: 'python-data',
    language: 'python',
    title: 'Data Processing',
    code: `import json
data = {"message": "Hello from Daytona sandbox!", "rows": 1000}
print(json.dumps(data))
print(">>> Processing complete")`,
  },
  {
    id: 'python-math',
    language: 'python',
    title: 'Math Computation',
    code: `import math
result = sum(math.sqrt(i) for i in range(1000))
print(f"Sum of square roots: {result:.2f}")
print(">>> Computation complete")`,
  },
  {
    id: 'python-list',
    language: 'python',
    title: 'List Operations',
    code: `numbers = list(range(100))
squares = [x**2 for x in numbers]
print(f"Generated {len(squares)} squares")
print(f"Max value: {max(squares)}")
print(">>> Done")`,
  },
];
