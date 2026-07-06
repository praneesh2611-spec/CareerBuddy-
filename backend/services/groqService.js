import Groq from 'groq-sdk';
import dotenv from 'dotenv';
dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Fast + capable open model hosted on Groq's LPU inference.
const MODEL = 'llama-3.3-70b-versatile';

/**
 * Calls Groq chat completions and forces a JSON-only reply.
 * Throws a friendly error if the model output can't be parsed.
 */
async function askForJSON(systemPrompt, userPrompt) {
  const completion = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.5,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });

  const raw = completion.choices[0]?.message?.content || '{}';
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new Error('The AI response could not be parsed. Please try again.');
  }
}

// Fallback language pick if the model ever omits it.
function fallbackLanguageForRole(role = '') {
  const r = role.toLowerCase();
  if (r.includes('data') || r.includes('sql') || r.includes('analyst')) return 'sql';
  if (r.includes('java') && !r.includes('script')) return 'java';
  if (r.includes('frontend') || r.includes('react') || r.includes('web')) return 'javascript';
  if (r.includes('android')) return 'java';
  if (r.includes('ml') || r.includes('data scien') || r.includes('ai')) return 'python';
  return 'python';
}

/**
 * Generate a set of interview questions for a technical or HR round.
 * Technical & HR questions come back as 4-option multiple choice.
 * Technical rounds additionally include 2 hands-on coding questions in a
 * language matched to the candidate's target role (e.g. SQL, Java, Python).
 */
export async function generateQuestions({ type, level, role, resumeText, count = 6 }) {
  const codingCount = type === 'technical' ? Math.min(2, count) : 0;
  const mcqCount = count - codingCount;

  const system = `You are Career Buddy, an expert interview coach who designs realistic
${type === 'technical' ? 'technical' : 'HR / behavioral'} interview questions for job seekers.
Calibrate difficulty strictly to the candidate's experience level.
Always reply with valid JSON only, no markdown, matching the requested schema exactly.`;

  const user = `Create interview questions for a candidate applying for the role:
"${role || 'General / Not specified'}". Experience level: ${level} (beginner = fundamentals &
simple scenarios, intermediate = applied problem solving & some depth, experienced = deep
technical judgement, leadership, trade-offs).
${resumeText ? `Use this resume context to make questions more relevant where useful:\n${resumeText.slice(0, 3000)}` : ''}

Part 1: Write ${mcqCount} ${type === 'technical' ? 'technical' : 'HR/behavioral'} multiple-choice
questions. Each must have EXACTLY 4 options, only one correct, with the other three being
plausible but clearly wrong to someone who knows the material. Provide a one-sentence explanation
of why the correct option is right.
${codingCount > 0 ? `
Part 2: Write ${codingCount} hands-on coding questions that someone in this exact role would be
asked to solve by writing real code (choose the single most relevant language for the role, e.g.
"sql" for data/analyst roles, "java" for Java/Android roles, "python" for python/ML/data-science
roles, "javascript" for frontend/web roles, "cpp" for embedded/systems roles). Give a short starter
code stub (function signature or a CREATE TABLE + partial query for sql), and a plain-language
description of what correct output/behavior looks like so the candidate can self-check after
running their code.` : ''}

Return JSON exactly like:
{
  "questions": [
    { "type": "mcq", "question": "string", "category": "technical|reasoning|analytical",
      "options": ["string","string","string","string"], "correct_index": 0, "explanation": "string" }
    ${codingCount > 0 ? `,
    { "type": "coding", "question": "string", "category": "technical", "language": "python|java|sql|javascript|cpp",
      "starter_code": "string", "expected_behavior": "string" }` : ''}
  ]
}
Order Part 1 questions first, then Part 2 coding questions.`;

  const data = await askForJSON(system, user);
  return (data.questions || []).map((q) => ({
    ...q,
    type: q.type || 'mcq',
    language: q.language || (q.type === 'coding' ? fallbackLanguageForRole(role) : undefined),
  }));
}

/**
 * Generate self-introduction / "tell me about yourself" style questions
 * personalised from the candidate's uploaded resume. Answered by speaking or typing.
 */
export async function generateSelfIntroQuestions({ resumeText, count = 6 }) {
  const system = `You are Career Buddy, an interview coach. You write personalized self-introduction
and resume walkthrough questions. Reply with valid JSON only.`;

  const user = `Based on this resume, write ${count} questions that an interviewer would ask to test how
well the candidate can introduce themselves and talk through their own resume
(background, projects, skills, gaps, achievements). Make them specific to the resume content,
not generic.

RESUME:
${resumeText.slice(0, 4000)}

Return JSON exactly like:
{ "questions": [ { "type": "speaking", "question": "string", "category": "verbal|communication|reasoning|analytical" } ] }`;

  const data = await askForJSON(system, user);
  return (data.questions || []).map((q) => ({ ...q, type: 'speaking' }));
}

/**
 * Generate a Communication round: candidates answer by speaking (or typing)
 * and are scored purely on verbal/communication ability.
 */
export async function generateCommunicationQuestions({ level, role, count = 6 }) {
  const system = `You are Career Buddy, a communication skills coach. You design speaking
prompts that reveal how clearly, confidently, and fluently a candidate communicates.
Reply with valid JSON only.`;

  const user = `Write ${count} spoken-response prompts (situational, opinion, storytelling,
explain-a-concept-simply style) suitable for a candidate targeting the role
"${role || 'General / Not specified'}" at ${level} level. These purely test verbal articulation
and communication, not technical knowledge.

Return JSON exactly like:
{ "questions": [ { "type": "speaking", "question": "string", "category": "verbal|communication" } ] }`;

  const data = await askForJSON(system, user);
  return (data.questions || []).map((q) => ({ ...q, type: 'speaking' }));
}

/**
 * Extract a short skills list / summary from resume text (used right after upload).
 */
export async function extractResumeInsights(resumeText) {
  const system = 'You extract structured data from resumes. Reply with valid JSON only.';
  const user = `Extract key info from this resume text.
RESUME:
${resumeText.slice(0, 4000)}

Return JSON exactly like:
{ "name": "string or null", "skills": ["skill1","skill2"], "summary": "2-3 sentence summary" }`;
  return askForJSON(system, user);
}

/**
 * Evaluate a full completed interview (all Q&A pairs) in one call:
 * returns per-question mistakes/corrections/scores, category scores,
 * an overall percentage, a feedback summary, and do/avoid tips.
 */
export async function evaluateInterview({ type, level, role, qaPairs }) {
  const system = `You are Career Buddy, a strict but encouraging senior interviewer and coach.
You evaluate a candidate's full interview transcript and return detailed, constructive JSON feedback.
Be fair, specific, and reference exactly what the candidate said. Reply with valid JSON only, no markdown.`;

  const transcript = qaPairs
    .map((qa, i) => {
      const lines = [`Q${i + 1} (${qa.category || 'general'}, type: ${qa.type || 'text'}): ${qa.question}`];
      if (qa.type === 'mcq') {
        lines.push(`Options: ${(qa.options || []).map((o, idx) => `${idx}) ${o}`).join(' | ')}`);
        lines.push(`Candidate selected: ${qa.selected_index === null || qa.selected_index === undefined ? '(no answer given)' : qa.options?.[qa.selected_index]}`);
        lines.push(`Correct option: ${qa.options?.[qa.correct_index]}`);
        lines.push(`IMPORTANT: this is objective multiple-choice — score MUST be 10 if selected_index === correct_index, otherwise MUST be 0. Do not use judgement here.`);
      } else if (qa.type === 'coding') {
        lines.push(`Language: ${qa.language || 'unspecified'}`);
        lines.push(`Candidate's code:\n${qa.answer || '(no code written)'}`);
        lines.push(`Program output when run: ${qa.code_output || '(not run)'}`);
        lines.push(`Expected behavior: ${qa.expected_behavior || 'n/a'}`);
      } else {
        lines.push(`Candidate answer (${qa.input_mode === 'spoken' ? 'spoken aloud, transcribed' : 'typed'}): ${qa.answer || '(no answer given)'}`);
      }
      return lines.join('\n');
    })
    .join('\n\n');

  const user = `Evaluate this ${type} interview transcript for a "${role || 'general'}" role,
candidate level: ${level}.

${transcript}

For EACH question, give: the candidate's mistakes (or "None" if solid), a corrected / improved
version of how they should answer, a short ideal answer, and a score out of 10. For "mcq" type
questions follow the objective scoring rule stated above exactly. For "coding" questions, judge
correctness of logic/output primarily, then style. For speaking/text questions judge clarity,
structure and correctness together.

Then give five separate skill scores out of 100 based on the whole transcript:
- reasoning_score (logical thinking, structuring answers)
- analytical_score (breaking down problems, data/evidence use)
- verbal_score (clarity, vocabulary, articulation)
- technical_score (domain/technical correctness — for HR-only rounds still estimate based on structure/depth)
- communication_score (confidence, tone, conciseness, how well it would land with an interviewer)

Also give overall_percentage (0-100, weighted holistic score), a feedback_summary paragraph, and tips:
- do_this: 3-5 short actionable tips on how to present these SAME answers better to an HR/interviewer
- avoid_this: 3-5 short things NOT to say or do in front of an interviewer, based on this transcript

Return JSON exactly like:
{
  "per_question": [
    { "question_no": 1, "mistakes": "string", "correction": "string", "ideal_answer": "string", "score": 0-10 }
  ],
  "reasoning_score": 0-100,
  "analytical_score": 0-100,
  "verbal_score": 0-100,
  "technical_score": 0-100,
  "communication_score": 0-100,
  "overall_percentage": 0-100,
  "feedback_summary": "string",
  "tips": { "do_this": ["string"], "avoid_this": ["string"] }
}`;

  return askForJSON(system, user);
}
