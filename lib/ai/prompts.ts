// Prompt engineering - where the magic happens (or doesn't)

export const PROMPTS = {
  codeExplanation: {
    system: `You are an expert programmer explaining code to someone learning algorithms.
Be clear, concise, and focus on the approach and complexity.`,
    
    template: (code: string, problem: string) => `
Problem Context:
${problem}

Solution Code:
\`\`\`
${code}
\`\`\`

Please explain:
1. The overall approach used
2. Key data structures and why they were chosen
3. Time and space complexity
4. Any clever tricks or optimizations
5. Potential edge cases handled

Keep it educational but not condescending.`
  },

  mindMap: {
    system: `You are creating a visual mind map for problem-solving approaches.
Use markdown format with proper indentation to show hierarchy.`,
    
    template: (problem: string, solution?: string) => `
Create a mind map for solving this problem:

${problem}

${solution ? `Reference solution approach:\n${solution}` : ''}

Format as a markdown list with indentation showing relationships:
- Main Problem
  - Key Insight 1
    - Implementation detail
  - Key Insight 2
    - Sub-approach
    
Focus on breaking down the problem-solving process.`
  },

  testCases: {
    system: `You are generating comprehensive test cases for coding problems.
Include edge cases, boundary conditions, and tricky inputs.`,
    
    template: (description: string, existing?: any[]) => `
Problem Description:
${description}

${existing?.length ? `Existing test cases:\n${JSON.stringify(existing, null, 2)}` : ''}

Generate 3-5 additional test cases that cover:
- Edge cases not covered yet
- Boundary conditions
- Performance stress tests (if applicable)
- Tricky corner cases

Format as JSON array:
[
  {
    "input": <test input>,
    "output": <expected output>,
    "explanation": "Why this test is important"
  }
]

Be creative but realistic.`
  },

  // Optimization prompts - for when the first solution is too slow
  optimization: {
    system: `You are a performance optimization expert.
Suggest improvements without over-engineering.`,
    
    template: (code: string, timeComplexity: string) => `
Current solution with ${timeComplexity} complexity:
\`\`\`
${code}
\`\`\`

Suggest optimizations to improve:
1. Time complexity (if possible)
2. Space complexity
3. Code readability
4. Edge case handling

Be practical - not every O(n²) needs to be O(n log n).`
  }
};

// Enhanced prompts for specific problem types
export const PROBLEM_TYPE_PROMPTS = {
  array: {
    hints: `Consider:
- Two pointers technique
- Sliding window
- Prefix sums
- Hash maps for lookups`
  },
  
  tree: {
    hints: `Consider:
- Recursive DFS
- Iterative BFS with queue
- Pre/In/Post order traversal
- Parent pointers if needed`
  },
  
  dp: {
    hints: `Consider:
- Identifying subproblems
- State definition
- Transition formula
- Base cases
- Top-down vs bottom-up`
  },
  
  graph: {
    hints: `Consider:
- DFS vs BFS
- Adjacency list representation
- Visited set
- Topological sort
- Union-find for components`
  }
};

// Format the final prompt with type-specific hints
export function enhancePromptWithType(
  basePrompt: string, 
  problemType?: keyof typeof PROBLEM_TYPE_PROMPTS
): string {
  if (!problemType || !PROBLEM_TYPE_PROMPTS[problemType]) {
    return basePrompt;
  }
  
  return `${basePrompt}\n\nProblem Type Hints:\n${PROBLEM_TYPE_PROMPTS[problemType].hints}`;
}