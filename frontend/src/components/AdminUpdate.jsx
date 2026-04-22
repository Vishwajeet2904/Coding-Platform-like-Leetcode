import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../utils/axiosClient';
import { useNavigate, NavLink } from 'react-router';

const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.enum(['array', 'linkedList', 'graph', 'dp', 'stack', 'queue']),
  visibleTestCases: z.array(z.object({
    input: z.string().min(1), output: z.string().min(1), explanation: z.string().min(1)
  })).min(1),
  hiddenTestCases: z.array(z.object({
    input: z.string().min(1), output: z.string().min(1)
  })).min(1),
  startCode: z.array(z.object({
    language: z.enum(['C++', 'Java', 'JavaScript']), initialCode: z.string().min(1)
  })).length(3),
  referenceSolution: z.array(z.object({
    language: z.enum(['C++', 'Java', 'JavaScript']), completeCode: z.string().min(1)
  })).length(3)
});

const S = {
  page: { minHeight: '100vh', backgroundColor: '#1a1a1a', color: '#eff1f6' },
  nav: { backgroundColor: '#282828', borderBottom: '1px solid #3a3a3a', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  card: { backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '10px', padding: '24px', marginBottom: '20px' },
  label: { display: 'block', fontSize: '13px', color: '#8d8d8d', marginBottom: '6px', fontWeight: '500' },
  input: (err) => ({ width: '100%', padding: '9px 12px', backgroundColor: '#1a1a1a', border: `1px solid ${err ? '#ff375f' : '#3a3a3a'}`, borderRadius: '6px', color: '#eff1f6', fontSize: '13px', outline: 'none' }),
  select: { width: '100%', padding: '9px 12px', backgroundColor: '#1a1a1a', border: '1px solid #3a3a3a', borderRadius: '6px', color: '#eff1f6', fontSize: '13px', outline: 'none' },
  textarea: (err) => ({ width: '100%', padding: '9px 12px', backgroundColor: '#1a1a1a', border: `1px solid ${err ? '#ff375f' : '#3a3a3a'}`, borderRadius: '6px', color: '#eff1f6', fontSize: '13px', outline: 'none', resize: 'vertical', minHeight: '80px' }),
  mono: { width: '100%', padding: '9px 12px', backgroundColor: '#1e1e1e', border: '1px solid #3a3a3a', borderRadius: '6px', color: '#d4d4d4', fontSize: '13px', outline: 'none', resize: 'vertical', minHeight: '100px', fontFamily: 'monospace' },
  btnPrimary: { padding: '8px 16px', backgroundColor: '#ffa116', border: 'none', borderRadius: '6px', color: '#1a1a1a', fontWeight: '600', fontSize: '13px', cursor: 'pointer' },
  btnDanger: { padding: '5px 10px', backgroundColor: 'transparent', border: '1px solid #ff375f40', borderRadius: '4px', color: '#ff375f', fontSize: '12px', cursor: 'pointer' },
  btnGhost: { padding: '5px 10px', backgroundColor: 'transparent', border: '1px solid #3a3a3a', borderRadius: '4px', color: '#8d8d8d', fontSize: '12px', cursor: 'pointer' },
  sectionTitle: { fontSize: '15px', fontWeight: '600', color: '#eff1f6', marginBottom: '16px' },
  tcBox: { backgroundColor: '#1a1a1a', border: '1px solid #3a3a3a', borderRadius: '8px', padding: '16px', marginBottom: '12px' },
  err: { color: '#ff375f', fontSize: '12px', marginTop: '3px' }
};

function AdminUpdate() {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loadingProblem, setLoadingProblem] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const { register, control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      startCode: [{ language: 'C++', initialCode: '' }, { language: 'Java', initialCode: '' }, { language: 'JavaScript', initialCode: '' }],
      referenceSolution: [{ language: 'C++', completeCode: '' }, { language: 'Java', completeCode: '' }, { language: 'JavaScript', completeCode: '' }]
    }
  });

  const { fields: visibleFields, append: appendVisible, remove: removeVisible } = useFieldArray({ control, name: 'visibleTestCases' });
  const { fields: hiddenFields, append: appendHidden, remove: removeHidden } = useFieldArray({ control, name: 'hiddenTestCases' });

  // Load all problems for selector
  useEffect(() => {
    axiosClient.get('/problem/getAllProblem').then(r => setProblems(r.data)).catch(console.error);
  }, []);

  // Load selected problem data
  const loadProblem = async (id) => {
    if (!id) return;
    setLoadingProblem(true);
    try {
      const { data } = await axiosClient.get(`/problem/problemById/${id}`);
      // Ensure all 3 languages present in startCode and referenceSolution
      const langs = ['C++', 'Java', 'JavaScript'];
      const startCode = langs.map(l => data.startCode.find(s => s.language === l) || { language: l, initialCode: '' });
      const referenceSolution = langs.map(l => data.referenceSolution.find(s => s.language === l) || { language: l, completeCode: '' });
      reset({ ...data, startCode, referenceSolution });
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProblem(false);
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    setSuccessMsg('');
    try {
      await axiosClient.put(`/problem/update/${selectedId}`, data);
      setSuccessMsg('Problem updated successfully!');
      setTimeout(() => navigate('/admin'), 1500);
    } catch (err) {
      alert(`Error: ${err.response?.data || err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={S.page}>
      <nav style={S.nav}>
        <NavLink to="/" style={{ textDecoration: 'none', fontSize: '18px', fontWeight: '700', color: '#ffa116' }}>{'<'}CodeArena{'>'}</NavLink>
        <NavLink to="/admin" style={{ textDecoration: 'none', fontSize: '13px', color: '#8d8d8d', border: '1px solid #3a3a3a', borderRadius: '6px', padding: '5px 12px' }}>← Admin</NavLink>
      </nav>

      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '32px 24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '24px' }}>Update Problem</h1>

        {/* Problem Selector */}
        <div style={S.card}>
          <label style={S.label}>Select Problem to Edit</label>
          <select
            style={{ ...S.select, marginBottom: '0' }}
            value={selectedId}
            onChange={e => { setSelectedId(e.target.value); loadProblem(e.target.value); }}
          >
            <option value="">-- Choose a problem --</option>
            {problems.map(p => (
              <option key={p._id} value={p._id}>{p.title} ({p.difficulty})</option>
            ))}
          </select>
        </div>

        {loadingProblem && (
          <div style={{ textAlign: 'center', padding: '32px', color: '#8d8d8d' }}>Loading problem data...</div>
        )}

        {successMsg && (
          <div style={{ backgroundColor: '#00b8a315', border: '1px solid #00b8a340', borderRadius: '8px', padding: '12px 16px', marginBottom: '16px', color: '#00b8a3', fontSize: '14px' }}>
            ✓ {successMsg}
          </div>
        )}

        {selectedId && !loadingProblem && (
          <form onSubmit={handleSubmit(onSubmit)}>

            {/* Basic Info */}
            <div style={S.card}>
              <p style={S.sectionTitle}>Basic Information</p>
              <div style={{ marginBottom: '14px' }}>
                <label style={S.label}>Title</label>
                <input {...register('title')} style={S.input(errors.title)} />
                {errors.title && <p style={S.err}>{errors.title.message}</p>}
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={S.label}>Description</label>
                <textarea {...register('description')} style={S.textarea(errors.description)} rows={5} />
                {errors.description && <p style={S.err}>{errors.description.message}</p>}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={S.label}>Difficulty</label>
                  <select {...register('difficulty')} style={S.select}>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label style={S.label}>Tag</label>
                  <select {...register('tags')} style={S.select}>
                    <option value="array">Array</option>
                    <option value="linkedList">Linked List</option>
                    <option value="graph">Graph</option>
                    <option value="dp">DP</option>
                    <option value="stack">Stack</option>
                    <option value="queue">Queue</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Visible Test Cases */}
            <div style={S.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <p style={{ ...S.sectionTitle, marginBottom: 0 }}>Visible Test Cases</p>
                <button type="button" onClick={() => appendVisible({ input: '', output: '', explanation: '' })} style={S.btnGhost}>+ Add</button>
              </div>
              {visibleFields.map((field, i) => (
                <div key={field.id} style={S.tcBox}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
                    <button type="button" onClick={() => removeVisible(i)} style={S.btnDanger}>Remove</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                    <div><label style={S.label}>Input</label><input {...register(`visibleTestCases.${i}.input`)} style={S.input(false)} /></div>
                    <div><label style={S.label}>Output</label><input {...register(`visibleTestCases.${i}.output`)} style={S.input(false)} /></div>
                  </div>
                  <div><label style={S.label}>Explanation</label><input {...register(`visibleTestCases.${i}.explanation`)} style={S.input(false)} /></div>
                </div>
              ))}
            </div>

            {/* Hidden Test Cases */}
            <div style={S.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <p style={{ ...S.sectionTitle, marginBottom: 0 }}>Hidden Test Cases</p>
                <button type="button" onClick={() => appendHidden({ input: '', output: '' })} style={S.btnGhost}>+ Add</button>
              </div>
              {hiddenFields.map((field, i) => (
                <div key={field.id} style={S.tcBox}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
                    <button type="button" onClick={() => removeHidden(i)} style={S.btnDanger}>Remove</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div><label style={S.label}>Input</label><input {...register(`hiddenTestCases.${i}.input`)} style={S.input(false)} /></div>
                    <div><label style={S.label}>Output</label><input {...register(`hiddenTestCases.${i}.output`)} style={S.input(false)} /></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Code Templates */}
            <div style={S.card}>
              <p style={S.sectionTitle}>Code Templates</p>
              {['C++', 'Java', 'JavaScript'].map((lang, i) => (
                <div key={lang} style={{ marginBottom: '24px', borderBottom: i < 2 ? '1px solid #3a3a3a' : 'none', paddingBottom: i < 2 ? '24px' : '0' }}>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: '#ffa116', marginBottom: '12px' }}>{lang}</p>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={S.label}>Initial Code (shown to users)</label>
                    <textarea {...register(`startCode.${i}.initialCode`)} style={S.mono} rows={5} />
                  </div>
                  <div>
                    <label style={S.label}>Reference Solution</label>
                    <textarea {...register(`referenceSolution.${i}.completeCode`)} style={S.mono} rows={5} />
                  </div>
                </div>
              ))}
            </div>

            <button type="submit" disabled={submitting} style={{ ...S.btnPrimary, width: '100%', padding: '12px', fontSize: '14px', opacity: submitting ? 0.7 : 1 }}>
              {submitting ? 'Updating...' : 'Update Problem'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default AdminUpdate;
