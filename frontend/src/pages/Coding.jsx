import { useState } from "react";
import Navbar from "../components/Navbar";
import Editor from "@monaco-editor/react";
import { Play, Check, Trophy, Search } from "lucide-react";
import "../styles/Coding.css";

const problems = [
  { id: 1, title: "Two Sum", difficulty: "Easy", category: "Arrays", solved: true },
  { id: 2, title: "Add Two Numbers", difficulty: "Medium", category: "Linked List", solved: true },
  { id: 3, title: "Longest Substring Without Repeating Characters", difficulty: "Medium", category: "Strings", solved: false },
  { id: 4, title: "Median of Two Sorted Arrays", difficulty: "Hard", category: "Arrays", solved: false },
  { id: 5, title: "Reverse Integer", difficulty: "Medium", category: "Math", solved: true },
  { id: 6, title: "Valid Parentheses", difficulty: "Easy", category: "Stack", solved: false },
  { id: 7, title: "Merge Two Sorted Lists", difficulty: "Easy", category: "Linked List", solved: true },
  { id: 8, title: "Binary Tree Inorder Traversal", difficulty: "Easy", category: "Trees", solved: false },
];

const defaultCode = `# Python solution
def two_sum(nums, target):
    """
    Given an array of integers nums and an integer target,
    return indices of the two numbers such that they add up to target.
    """
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

# Test your solution
print(two_sum([2, 7, 11, 15], 9))  # Expected: [0, 1]
`;

const Coding = () => {
  const [selectedProblem, setSelectedProblem] = useState(problems[0]);
  const [code, setCode] = useState(defaultCode);
  const [language, setLanguage] = useState("python");
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");

  const runCode = () => {
    setIsRunning(true);
    setOutput("Running tests...\n");

    setTimeout(() => {
      setOutput(`Running tests...

✓ Test Case 1: Passed
  Input: nums = [2,7,11,15], target = 9
  Expected: [0,1]
  Output: [0,1]

✓ Test Case 2: Passed
  Input: nums = [3,2,4], target = 6
  Expected: [1,2]
  Output: [1,2]

✓ Test Case 3: Passed
  Input: nums = [3,3], target = 6
  Expected: [0,1]
  Output: [0,1]

All test cases passed!
Runtime: 52ms (Beats 87.5%)
Memory: 14.2MB (Beats 92.3%)`);
      setIsRunning(false);
    }, 1500);
  };

  const filteredProblems = problems.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = difficultyFilter === "all" || p.difficulty.toLowerCase() === difficultyFilter;
    return matchesSearch && matchesDifficulty;
  });

  return (
    <div className="coding-page">
      <Navbar />

      <main className="coding-main">
        <div className="problem-sidebar">
          <div className="problem-sidebar-header">
            <h2 className="problem-sidebar-title">Problems</h2>

            <div className="problem-search">
              <Search />
              <input
                type="text"
                placeholder="Search problems..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="problem-filters">
              {["all", "easy", "medium", "hard"].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setDifficultyFilter(filter)}
                  className={`filter-btn ${difficultyFilter === filter ? "active" : ""}`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="problem-list">
            {filteredProblems.map((problem) => (
              <button
                key={problem.id}
                onClick={() => setSelectedProblem(problem)}
                className={`problem-item ${selectedProblem.id === problem.id ? "selected" : ""}`}
              >
                <div className="problem-item-header">
                  {problem.solved ? (
                    <Check className="problem-item-check solved" />
                  ) : (
                    <div className="problem-item-check unsolved" />
                  )}
                  <span className="problem-item-title">{problem.id}. {problem.title}</span>
                </div>
                <div className="problem-item-meta">
                  <span className={`problem-difficulty ${problem.difficulty.toLowerCase()}`}>
                    {problem.difficulty}
                  </span>
                  <span className="problem-category">• {problem.category}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="problem-stats">
            <div className="problem-stats-content">
              <div className="problem-stats-label">
                <Trophy />
                <span>Solved</span>
              </div>
              <span className="problem-stats-value">156 / 500</span>
            </div>
          </div>
        </div>

        <div className="coding-content">
          <div className="problem-description">
            <div className="problem-header">
              <h1 className="problem-title">{selectedProblem.id}. {selectedProblem.title}</h1>
              <span className={`difficulty-badge ${selectedProblem.difficulty.toLowerCase()}`}>
                {selectedProblem.difficulty}
              </span>
            </div>

            <div className="problem-content">
              <p>
                Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to <code>target</code>.
              </p>
              <p>
                You may assume that each input would have exactly one solution, and you may not use the same element twice.
              </p>

              <h4>Example 1:</h4>
              <div className="example-box">
                <p><strong>Input:</strong> nums = [2,7,11,15], target = 9</p>
                <p><strong>Output:</strong> [0,1]</p>
                <p><strong>Explanation:</strong> Because nums[0] + nums[1] == 9, we return [0, 1].</p>
              </div>

              <h4>Constraints:</h4>
              <ul className="constraints-list">
                <li>2 ≤ nums.length ≤ 10⁴</li>
                <li>-10⁹ ≤ nums[i] ≤ 10⁹</li>
                <li>-10⁹ ≤ target ≤ 10⁹</li>
              </ul>
            </div>
          </div>

          <div className="editor-section">
            <div className="editor-header">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="language-select"
              >
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>
              <div className="editor-actions">
                <button className="btn btn-secondary btn-sm" onClick={runCode} disabled={isRunning}>
                  <Play />
                  {isRunning ? "Running..." : "Run"}
                </button>
                <button className="btn btn-hero btn-sm">Submit</button>
              </div>
            </div>

            <div className="editor-container">
              <div className="code-editor">
                <Editor
                  height="100%"
                  language={language}
                  value={code}
                  onChange={(value) => setCode(value || "")}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    fontFamily: "'JetBrains Mono', monospace",
                    padding: { top: 16 },
                    scrollBeyondLastLine: false,
                  }}
                />
              </div>

              <div className="output-panel">
                <div className="output-header">
                  <h3>Output</h3>
                </div>
                <div className="output-content">
                  <pre>{output || "Click 'Run' to see output..."}</pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Coding;
