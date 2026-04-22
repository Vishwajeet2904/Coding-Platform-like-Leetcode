import { useState, useEffect, useRef, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { useParams, NavLink } from 'react-router';
import axiosClient from "../utils/axiosClient";
import SubmissionHistory from "../components/SubmissionHistory";
import ChatAi from '../components/ChatAi';
import Editorial from '../components/Editorial';

const langMap = { cpp: 'C++', java: 'Java', javascript: 'JavaScript' };

const diffStyle = (d) => {
  const m = { easy: { color: '#00b8a3', bg: '#00b8a315' }, medium: { color: '#ffc01e', bg: '#ffc01e15' }, hard: { color: '#ff375f', bg: '#ff375f15' } };
  return m[d] || { color: '#8d8d8d', bg: '#33333380' };
};

const TAB_BTN = (active) => ({
  padding: '10px 16px', fontSize: '13px', fontWeight: '500', cursor: 'pointer',
  background: 'none', border: 'none', borderBottom: active ? '2px solid #ffa116' : '2px solid transparent',
  color: active ? '#ffa116' : '#8d8d8d', transition: 'all 0.15s', whiteSpace: 'nowrap'
});

const ProblemPage = () => {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [aiReview, setAiReview] = useState('');
  const [aiReviewLoading, setAiReviewLoading] = useState(false);
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('code');
  const [fontSize, setFontSize] = useState(14);
  const [seconds, setSeconds] = useState(0);
  const [timerOn, setTimerOn] = useState(true);
  const editorRef = useRef(null);
  const timerRef = useRef(null);
  const { problemId } = useParams();

  // Timer
  useEffect(() => {
    if (timerOn) {
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [timerOn]);

  const formatTime = (s) => `${String(Math.floor(s / 3600)).padStart(2,'0')}:${String(Math.floor((s % 3600) / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;

  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {
        const response = await axiosClient.get(`/problem/problemById/${problemId}`);
        const entry = response.data.startCode.find(sc => sc.language === langMap[selectedLanguage]);
        setProblem(response.data);
        setCode(entry ? entry.initialCode : '');
      } catch (error) {
        console.error('Error fetching problem:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
  }, [problemId]);

  useEffect(() => {
    if (problem) {
      const entry = problem.startCode.find(sc => sc.language === langMap[selectedLanguage]);
      setCode(entry ? entry.initialCode : '');
    }
  }, [selectedLanguage, problem]);

  const handleReset = () => {
    if (problem) {
      const entry = problem.startCode.find(sc => sc.language === langMap[selectedLanguage]);
      setCode(entry ? entry.initialCode : '');
    }
  };

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, { code, language: selectedLanguage });
      setRunResult(response.data);
      setActiveRightTab('testcase');
    } catch {
      setRunResult({ success: false, testCases: [] });
      setActiveRightTab('testcase');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCode = async () => {
    setLoading(true);
    setSubmitResult(null);
    setAiReview('');
    try {
      const response = await axiosClient.post(`/submission/submit/${problemId}`, { code, language: selectedLanguage });
      setSubmitResult(response.data);
      setActiveRightTab('result');
      setLoading(false); // Stop loading spinner immediately after result

      // Auto-trigger AI code review in background
      setAiReviewLoading(true);
      try {
        const codeForReview = code.length > 2000 ? code.substring(0, 2000) + '...' : code;
        const reviewRes = await axiosClient.post('/ai/code-review', {
          code: codeForReview,
          language: selectedLanguage,
          title: problem.title,
          description: problem.description,
          accepted: response.data.accepted,
          runtime: response.data.runtime,
          memory: response.data.memory
        });
        if (reviewRes.data?.review) {
          setAiReview(reviewRes.data.review);
        } else {
          setAiReview('_error_');
        }
      } catch (err) {
        console.error('AI review error:', err?.response?.data || err.message);
        setAiReview('_error_');
      } finally {
        setAiReviewLoading(false);
      }
    } catch {
      setSubmitResult(null);
      setActiveRightTab('result');
      setLoading(false);
    }
  };

  // Keyboard shortcut: Ctrl+Enter = Run, Ctrl+Shift+Enter = Submit
  const handleKeyDown = useCallback((e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'Enter') { e.preventDefault(); handleSubmitCode(); }
    else if (e.ctrlKey && e.key === 'Enter') { e.preventDefault(); handleRun(); }
  }, [code, selectedLanguage]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const getMonacoLang = (l) => ({ javascript: 'javascript', java: 'java', cpp: 'cpp' }[l] || 'javascript');

  if (loading && !problem) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a1a' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ffa116" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
            <path d="M21 12a9 9 0 11-6.219-8.56" />
          </svg>
          <span style={{ color: '#8d8d8d', fontSize: '14px' }}>Loading problem...</span>
        </div>
        <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#1a1a1a', color: '#eff1f6', overflow: 'hidden' }}>

      {/* Top Navbar */}
      <div style={{ height: '44px', backgroundColor: '#282828', borderBottom: '1px solid #3a3a3a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', flexShrink: 0 }}>
        <NavLink to="/" style={{ textDecoration: 'none', fontSize: '16px', fontWeight: '700', color: '#ffa116' }}>
          {'<'}CodeArena{'>'}
        </NavLink>

        {/* Timer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontFamily: 'monospace', fontSize: '13px', color: '#8d8d8d' }}>{formatTime(seconds)}</span>
          <button onClick={() => setTimerOn(t => !t)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8d8d8d', padding: '4px' }}>
            {timerOn ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
            )}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={handleRun} disabled={loading} style={{ padding: '5px 14px', backgroundColor: 'transparent', border: '1px solid #3a3a3a', borderRadius: '5px', color: loading ? '#555' : '#eff1f6', fontSize: '13px', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            {loading ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 11-6.219-8.56"/></svg> : null}
            Run
          </button>
          <button onClick={handleSubmitCode} disabled={loading} style={{ padding: '5px 14px', backgroundColor: loading ? '#cc8010' : '#ffa116', border: 'none', borderRadius: '5px', color: '#1a1a1a', fontSize: '13px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer' }}>
            Submit
          </button>
        </div>
      </div>

      {/* Main Split */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* LEFT PANEL */}
        <div style={{ width: '50%', display: 'flex', flexDirection: 'column', borderRight: '1px solid #3a3a3a', overflow: 'hidden' }}>
          {/* Left Tabs */}
          <div style={{ display: 'flex', backgroundColor: '#282828', borderBottom: '1px solid #3a3a3a', overflowX: 'auto', flexShrink: 0 }}>
            {['description', 'editorial', 'solutions', 'submissions', 'chatAI'].map(tab => (
              <button key={tab} style={TAB_BTN(activeLeftTab === tab)} onClick={() => setActiveLeftTab(tab)}>
                {tab === 'chatAI' ? 'AI Chat' : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Left Content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
            {problem && (
              <>
                {/* DESCRIPTION */}
                {activeLeftTab === 'description' && (
                  <div>
                    <div style={{ marginBottom: '16px' }}>
                      <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#eff1f6', marginBottom: '10px' }}>{problem.title}</h1>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: diffStyle(problem.difficulty).color, backgroundColor: diffStyle(problem.difficulty).bg, padding: '3px 10px', borderRadius: '12px', textTransform: 'capitalize' }}>
                          {problem.difficulty}
                        </span>
                        <span style={{ fontSize: '12px', color: '#8d8d8d', backgroundColor: '#33333380', padding: '3px 10px', borderRadius: '12px' }}>
                          {problem.tags}
                        </span>
                      </div>
                    </div>

                    <div style={{ fontSize: '14px', lineHeight: '1.7', color: '#d4d4d4', whiteSpace: 'pre-wrap', marginBottom: '24px' }}>
                      {problem.description}
                    </div>

                    <div>
                      {problem.visibleTestCases.map((ex, i) => (
                        <div key={i} style={{ marginBottom: '16px' }}>
                          <p style={{ fontSize: '13px', fontWeight: '600', color: '#eff1f6', marginBottom: '8px' }}>Example {i + 1}:</p>
                          <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '8px', padding: '12px 16px', fontFamily: 'monospace', fontSize: '13px' }}>
                            <div style={{ marginBottom: '4px' }}><span style={{ color: '#8d8d8d' }}>Input: </span><span style={{ color: '#eff1f6' }}>{ex.input}</span></div>
                            <div style={{ marginBottom: '4px' }}><span style={{ color: '#8d8d8d' }}>Output: </span><span style={{ color: '#eff1f6' }}>{ex.output}</span></div>
                            {ex.explanation && <div><span style={{ color: '#8d8d8d' }}>Explanation: </span><span style={{ color: '#eff1f6' }}>{ex.explanation}</span></div>}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={{ marginTop: '20px', padding: '12px 16px', backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '8px', fontSize: '12px', color: '#8d8d8d' }}>
                      <span style={{ marginRight: '16px' }}>⌨️ <strong style={{ color: '#eff1f6' }}>Ctrl+Enter</strong> to Run</span>
                      <span>⌨️ <strong style={{ color: '#eff1f6' }}>Ctrl+Shift+Enter</strong> to Submit</span>
                    </div>
                  </div>
                )}

                {/* EDITORIAL */}
                {activeLeftTab === 'editorial' && (
                  <div>
                    <Editorial problem={problem} />
                  </div>
                )}

                {/* SOLUTIONS */}
                {activeLeftTab === 'solutions' && (
                  <div>
                    <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#eff1f6' }}>Reference Solutions</h2>
                    {problem.referenceSolution?.map((sol, i) => (
                      <div key={i} style={{ marginBottom: '20px', border: '1px solid #3a3a3a', borderRadius: '8px', overflow: 'hidden' }}>
                        <div style={{ backgroundColor: '#282828', padding: '8px 16px', borderBottom: '1px solid #3a3a3a', fontSize: '13px', fontWeight: '600', color: '#ffa116' }}>
                          {sol.language}
                        </div>
                        <pre style={{ margin: 0, padding: '16px', backgroundColor: '#1e1e1e', fontSize: '13px', overflowX: 'auto', color: '#d4d4d4', fontFamily: 'monospace', lineHeight: '1.6' }}>
                          <code>{sol.completeCode}</code>
                        </pre>
                      </div>
                    ))}
                  </div>
                )}

                {/* SUBMISSIONS */}
                {activeLeftTab === 'submissions' && (
                  <div>
                    <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#eff1f6' }}>My Submissions</h2>
                    <SubmissionHistory problemId={problemId} />
                  </div>
                )}

                {/* CHAT AI */}
                {activeLeftTab === 'chatAI' && (
                  <div style={{ height: '100%' }}>
                    <ChatAi problem={problem} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={{ width: '50%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Right Tabs + Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#282828', borderBottom: '1px solid #3a3a3a', flexShrink: 0, padding: '0 8px' }}>
            <div style={{ display: 'flex' }}>
              {['code', 'testcase', 'result'].map(tab => (
                <button key={tab} style={TAB_BTN(activeRightTab === tab)} onClick={() => setActiveRightTab(tab)}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
            {/* Font size + Reset */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button onClick={() => setFontSize(f => Math.max(10, f - 1))} style={{ background: 'none', border: '1px solid #3a3a3a', borderRadius: '4px', color: '#8d8d8d', cursor: 'pointer', width: '24px', height: '24px', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
              <span style={{ fontSize: '11px', color: '#8d8d8d', minWidth: '28px', textAlign: 'center' }}>{fontSize}px</span>
              <button onClick={() => setFontSize(f => Math.min(24, f + 1))} style={{ background: 'none', border: '1px solid #3a3a3a', borderRadius: '4px', color: '#8d8d8d', cursor: 'pointer', width: '24px', height: '24px', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
              <button onClick={handleReset} title="Reset to starter code" style={{ background: 'none', border: '1px solid #3a3a3a', borderRadius: '4px', color: '#8d8d8d', cursor: 'pointer', padding: '3px 8px', fontSize: '11px', marginLeft: '4px' }}>Reset</button>
            </div>
          </div>

          {/* Code Tab */}
          {activeRightTab === 'code' && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* Language Selector */}
              <div style={{ display: 'flex', gap: '4px', padding: '8px 12px', backgroundColor: '#1e1e1e', borderBottom: '1px solid #3a3a3a', flexShrink: 0 }}>
                {['javascript', 'java', 'cpp'].map(lang => (
                  <button key={lang} onClick={() => setSelectedLanguage(lang)} style={{ padding: '4px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: '500', cursor: 'pointer', border: 'none', backgroundColor: selectedLanguage === lang ? '#ffa11620' : 'transparent', color: selectedLanguage === lang ? '#ffa116' : '#8d8d8d', transition: 'all 0.15s' }}>
                    {lang === 'cpp' ? 'C++' : lang === 'javascript' ? 'JavaScript' : 'Java'}
                  </button>
                ))}
              </div>

              {/* Editor */}
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <Editor
                  height="100%"
                  language={getMonacoLang(selectedLanguage)}
                  value={code}
                  onChange={v => setCode(v || '')}
                  onMount={e => { editorRef.current = e; }}
                  theme="vs-dark"
                  options={{ fontSize, minimap: { enabled: false }, scrollBeyondLastLine: false, automaticLayout: true, tabSize: 2, wordWrap: 'on', lineNumbers: 'on', glyphMargin: false, folding: true, lineDecorationsWidth: 10, lineNumbersMinChars: 3, renderLineHighlight: 'line', cursorStyle: 'line', mouseWheelZoom: false, padding: { top: 12 } }}
                />
              </div>
            </div>
          )}

          {/* Testcase Tab */}
          {activeRightTab === 'testcase' && (
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
              {!runResult ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#8d8d8d', fontSize: '14px' }}>
                  Click <strong style={{ color: '#eff1f6' }}>Run</strong> or press <strong style={{ color: '#eff1f6' }}>Ctrl+Enter</strong> to test your code
                </div>
              ) : (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    {runResult.success ? (
                      <span style={{ fontSize: '16px', fontWeight: '700', color: '#00b8a3' }}>✓ All Tests Passed</span>
                    ) : (
                      <span style={{ fontSize: '16px', fontWeight: '700', color: '#ff375f' }}>✗ Some Tests Failed</span>
                    )}
                    {runResult.runtime > 0 && <span style={{ fontSize: '12px', color: '#8d8d8d' }}>{runResult.runtime}s · {runResult.memory}KB</span>}
                  </div>
                  {runResult.testCases?.map((tc, i) => (
                    <div key={i} style={{ marginBottom: '12px', border: `1px solid ${tc.status_id === 3 ? '#00b8a330' : '#ff375f30'}`, borderRadius: '8px', overflow: 'hidden' }}>
                      <div style={{ padding: '8px 14px', backgroundColor: tc.status_id === 3 ? '#00b8a310' : '#ff375f10', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600' }}>
                        <span style={{ color: tc.status_id === 3 ? '#00b8a3' : '#ff375f' }}>{tc.status_id === 3 ? '✓' : '✗'}</span>
                        <span style={{ color: '#eff1f6' }}>Case {i + 1}</span>
                        {tc.status_id === 5 && <span style={{ fontSize: '11px', color: '#ffc01e', marginLeft: 'auto' }}>Time Limit Exceeded</span>}
                        {tc.status_id === 6 && <span style={{ fontSize: '11px', color: '#ff375f', marginLeft: 'auto' }}>Compilation Error</span>}
                        {tc.status_id === 11 && <span style={{ fontSize: '11px', color: '#ff375f', marginLeft: 'auto' }}>Runtime Error</span>}
                      </div>
                      <div style={{ padding: '12px 14px', fontFamily: 'monospace', fontSize: '12px', backgroundColor: '#1e1e1e' }}>
                        <div style={{ marginBottom: '6px' }}><span style={{ color: '#8d8d8d' }}>Input: </span><span style={{ color: '#eff1f6' }}>{tc.stdin}</span></div>
                        <div style={{ marginBottom: '6px' }}><span style={{ color: '#8d8d8d' }}>Expected: </span><span style={{ color: '#eff1f6' }}>{tc.expected_output}</span></div>
                        <div style={{ marginBottom: tc.stderr ? '6px' : '0' }}><span style={{ color: '#8d8d8d' }}>Output: </span><span style={{ color: tc.status_id === 3 ? '#00b8a3' : '#ff375f' }}>{tc.stdout || 'null'}</span></div>
                        {tc.stderr && (
                          <div style={{ marginTop: '8px', padding: '8px 10px', backgroundColor: '#ff375f10', border: '1px solid #ff375f30', borderRadius: '6px' }}>
                            <div style={{ fontSize: '11px', fontWeight: '600', color: '#ff375f', marginBottom: '4px' }}>Error:</div>
                            <pre style={{ margin: 0, fontSize: '11px', color: '#ff375f', whiteSpace: 'pre-wrap', wordBreak: 'break-all', lineHeight: '1.5' }}>{tc.stderr}</pre>
                          </div>
                        )}
                        {tc.compile_output && (
                          <div style={{ marginTop: '8px', padding: '8px 10px', backgroundColor: '#ffc01e10', border: '1px solid #ffc01e30', borderRadius: '6px' }}>
                            <div style={{ fontSize: '11px', fontWeight: '600', color: '#ffc01e', marginBottom: '4px' }}>Compiler Output:</div>
                            <pre style={{ margin: 0, fontSize: '11px', color: '#ffc01e', whiteSpace: 'pre-wrap', wordBreak: 'break-all', lineHeight: '1.5' }}>{tc.compile_output}</pre>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Result Tab */}
          {activeRightTab === 'result' && (
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
              {!submitResult ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#8d8d8d', fontSize: '14px' }}>
                  Click <strong style={{ color: '#eff1f6' }}>Submit</strong> or press <strong style={{ color: '#eff1f6' }}>Ctrl+Shift+Enter</strong> to submit
                </div>
              ) : (
                <div>
                  {submitResult.accepted ? (
                    <div>
                      <div style={{ textAlign: 'center', padding: '32px 0' }}>
                        <div style={{ fontSize: '48px', marginBottom: '8px' }}>🎉</div>
                        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#00b8a3', marginBottom: '4px' }}>Accepted</h2>
                        <p style={{ color: '#8d8d8d', fontSize: '14px' }}>Great job! Your solution passed all test cases.</p>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '16px' }}>
                        {[
                          { label: 'Test Cases', value: `${submitResult.passedTestCases}/${submitResult.totalTestCases}`, color: '#00b8a3' },
                          { label: 'Runtime', value: `${submitResult.runtime}s`, color: '#ffa116' },
                          { label: 'Memory', value: `${submitResult.memory}KB`, color: '#ffa116' },
                        ].map(stat => (
                          <div key={stat.label} style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
                            <div style={{ fontSize: '20px', fontWeight: '700', color: stat.color }}>{stat.value}</div>
                            <div style={{ fontSize: '12px', color: '#8d8d8d', marginTop: '4px' }}>{stat.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ textAlign: 'center', padding: '32px 0' }}>
                        <div style={{ fontSize: '48px', marginBottom: '8px' }}>❌</div>
                        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#ff375f', marginBottom: '4px' }}>Wrong Answer</h2>
                        <p style={{ color: '#8d8d8d', fontSize: '14px' }}>{submitResult.passedTestCases}/{submitResult.totalTestCases} test cases passed</p>
                      </div>
                    </div>
                  )}

                  {/* AI Code Review */}
                  <div style={{ marginTop: '24px', borderTop: '1px solid #3a3a3a', paddingTop: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                      <span style={{ fontSize: '16px' }}>🤖</span>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: '#eff1f6' }}>AI Code Review</span>
                    </div>

                    {aiReviewLoading ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '16px', backgroundColor: '#282828', borderRadius: '8px', border: '1px solid #3a3a3a' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffa116" strokeWidth="2" style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }}>
                          <path d="M21 12a9 9 0 11-6.219-8.56" />
                        </svg>
                        <span style={{ fontSize: '13px', color: '#8d8d8d' }}>Analyzing your code...</span>
                      </div>
                    ) : aiReview === '_error_' ? (
                      <div style={{ padding: '12px 16px', backgroundColor: '#282828', borderRadius: '8px', border: '1px solid #3a3a3a', fontSize: '13px', color: '#8d8d8d' }}>
                        Could not generate review. Please try again later.
                      </div>
                    ) : aiReview ? (
                      <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '8px', padding: '16px' }}>
                        {aiReview.split('\n').map((line, i) => {
                          if (line.startsWith('## ')) return <h4 key={i} style={{ fontSize: '13px', fontWeight: '700', color: '#ffa116', marginTop: '14px', marginBottom: '6px' }}>{line.replace('## ', '')}</h4>;
                          if (line.includes('**')) {
                            const parts = line.split('**');
                            return <p key={i} style={{ fontSize: '12px', color: '#d4d4d4', lineHeight: '1.6', marginBottom: '3px' }}>
                              {parts.map((p, j) => j % 2 === 1 ? <strong key={j} style={{ color: '#eff1f6' }}>{p}</strong> : p)}
                            </p>;
                          }
                          if (line.trim() === '') return <div key={i} style={{ height: '4px' }} />;
                          return <p key={i} style={{ fontSize: '12px', color: '#d4d4d4', lineHeight: '1.6', marginBottom: '3px' }}>{line}</p>;
                        })}
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
};

export default ProblemPage;
