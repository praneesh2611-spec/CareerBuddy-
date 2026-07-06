// Executes candidate-submitted code for the "run code" button in the coding
// round, using the free public Piston execution engine (https://github.com/engineer-man/piston).
// No API key required. If your deployment has no outbound internet access,
// swap PISTON_URL for a self-hosted Piston instance.

const PISTON_URL = process.env.PISTON_URL || 'https://emkc.org/api/v2/piston';

// Map our simple language names -> Piston's runtime "language" key.
const LANGUAGE_ALIASES = {
  python: 'python',
  python3: 'python',
  java: 'java',
  javascript: 'javascript',
  js: 'javascript',
  node: 'javascript',
  sql: 'sqlite3',
  sqlite: 'sqlite3',
  cpp: 'cpp',
  'c++': 'cpp',
  c: 'c',
};

let runtimeCache = null;
let runtimeCacheAt = 0;

async function getRuntimes() {
  const fresh = Date.now() - runtimeCacheAt < 1000 * 60 * 30; // 30 min cache
  if (runtimeCache && fresh) return runtimeCache;
  const res = await fetch(`${PISTON_URL}/runtimes`);
  if (!res.ok) throw new Error('Could not reach the code execution service.');
  runtimeCache = await res.json();
  runtimeCacheAt = Date.now();
  return runtimeCache;
}

function fileNameFor(language) {
  const map = {
    python: 'main.py',
    java: 'Main.java',
    javascript: 'main.js',
    sqlite3: 'main.sql',
    cpp: 'main.cpp',
    c: 'main.c',
  };
  return map[language] || 'main.txt';
}

/**
 * Run a piece of code and return { stdout, stderr, exitCode, compileError }.
 */
export async function runCode({ language, code, stdin = '' }) {
  const lang = LANGUAGE_ALIASES[(language || '').toLowerCase()] || (language || '').toLowerCase();

  if (lang === 'sqlite3') {
    // Piston's sqlite3 runtime executes a .sql file directly against a fresh in-memory db.
  }

  const runtimes = await getRuntimes();
  const match = runtimes.find((r) => r.language === lang || (r.aliases || []).includes(lang));
  if (!match) {
    return { stdout: '', stderr: `Unsupported language: ${language}`, exitCode: 1, compileError: null };
  }

  const res = await fetch(`${PISTON_URL}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: match.language,
      version: match.version,
      files: [{ name: fileNameFor(match.language), content: code || '' }],
      stdin,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Code execution service error: ${text || res.status}`);
  }

  const data = await res.json();
  const compile = data.compile;
  const run = data.run || {};

  return {
    stdout: run.stdout || '',
    stderr: run.stderr || '',
    exitCode: run.code ?? null,
    compileError: compile && compile.code !== 0 ? compile.stderr || compile.output : null,
  };
}
