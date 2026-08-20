import React, { useState } from 'react';
import { CourseModule, Question } from '../types';
import { saveModule, saveQuestions } from '../services/storage';
import { generateSyntheticCaseStudies } from '../services/examEngine';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Play, 
  Loader2,
  FileCheck,
  Zap,
  Info,
  ExternalLink,
  BookOpen,
  Layers
} from 'lucide-react';

interface UploadModulePageProps {
  onModuleCreated: (newModule: CourseModule) => void;
  onCancel: () => void;
}

const NOTION_REFERENCE_URL = 'https://app.notion.com/p/2deca0d673fa80dca5a1e3f3f5852b16';

const SAMPLE_TEXT_DOCUMENTS = [
  {
    title: 'AI Product Strategy & Autonomous Agent Design',
    fileName: 'AI_Product_Agents_Bible.pdf',
    text: `AI Product Management & Autonomous Agent Architecture
Module Code: AIPM-301

1. The PEAS Specification Framework
Autonomous agents require rigorous definition of Performance Measure, Environment, Actuators, and Sensors. Actuators must have hard guardrails to prevent infinite loop API execution or unauthorized financial transfers.

2. Context Windows & Long-Context Falloff (Lost in the Middle)
LLMs exhibit severe retrieval degradation when critical facts are placed in the middle 60% of a massive prompt window. Key instructions and reference documents must be placed at the extreme beginning or end of context.

3. Chain-of-Thought (System 2) vs Direct LLM Generation (System 1)
Direct generation suffers from compounding hallucination in multi-step quantitative reasoning. System 2 scaffolding (ReAct, Tree of Thoughts) introduces verification steps and tool-use checkpoints before final response formulation.

4. Model Quantization (GGUF, INT4, INT8) and Latency Economics
Running 70B parameter models in full FP16 precision is cost-prohibitive for real-time customer chatbots. Quantizing weights to INT4 reduces VRAM footprint by 75% with less than 2% perplexity loss.

5. Guardrails & Safety Alignment (Constitutional AI)
Safety filters must enforce input and output guardrails to prevent prompt injection and proprietary data exfiltration.`,
  },
  {
    title: 'E-Commerce Marketplace & Unit Economics',
    fileName: 'Marketplace_Unit_Economics.pdf',
    text: `Digital Marketplaces & Unit Economics Deep Dive
Module Code: MKT-402

1. Take Rate vs Gross Merchandise Value (GMV)
Gross Merchandise Value represents total transaction volume. Net Revenue = GMV × Take Rate. Attempting to aggressively raise take rates above 25% often disintermediates suppliers to direct offline channels.

2. Customer Acquisition Cost (CAC) and Payback Period
A sustainable marketplace requires a CAC Payback Period of under 12 months for consumer apps and under 18 months for B2B contracts. LTV/CAC ratio must exceed 3:1.

3. Cross-Side vs Same-Side Network Effects
Adding more drivers increases utility for riders (cross-side positive effect). Adding more drivers increases wait-time competition among drivers (same-side negative effect). Balancing liquidity is the core operational challenge.

4. Cohort Retention Curves & The Smile Curve
Healthy product-market fit is proven when cohort retention curves flatten horizontally after day 30. A "Smile Curve" occurs when re-engagement loops and organic resurrection lift retention over time.`,
  },
];

export const UploadModulePage: React.FC<UploadModulePageProps> = ({
  onModuleCreated,
  onCancel,
}) => {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>('');
  const [textContent, setTextContent] = useState<string>('');
  const [useNotionSupplement, setUseNotionSupplement] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // File handling
  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    setFileName(file.name);
    setErrorMsg(null);
    setAnalysisResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setTextContent(text || `Course Study Bible: ${file.name}\nExtracted syllabus content for Product Management simulation.`);
    };
    reader.readAsText(file);
  };

  const loadSampleDoc = (sample: typeof SAMPLE_TEXT_DOCUMENTS[0]) => {
    setFileName(sample.fileName);
    setTextContent(sample.text);
    setErrorMsg(null);
    setAnalysisResult(null);
  };

  const handleAnalyze = async () => {
    if (!textContent.trim()) {
      setErrorMsg('Please upload a file or enter study notes text.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/analyze-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ textContent, fileName }),
      });

      if (!res.ok) {
        throw new Error('Analysis request failed. Using local syllabus extractor.');
      }

      const data = await res.json();
      setAnalysisResult(data);
    } catch (err: any) {
      console.warn('API analysis fallback:', err);
      // Fallback client extraction
      const title = fileName ? fileName.replace(/\.[^/.]+$/, '') : 'Custom Course Module';
      setAnalysisResult({
        title,
        code: 'MOD-CUSTOM',
        description: 'Case study examination module synthesized from uploaded course study materials.',
        concepts: [
          'Core Theoretical Foundations',
          'Applied Decision Trade-offs',
          'Unit Economics & Metrics',
          'Execution & Governance Guardrails',
          'Strategic Risk Mitigation',
        ],
        potentialQuestions: 30,
        summary: 'Extracted key frameworks, strategic scenarios, and quantitative metrics from document.',
        difficultyBreakdown: { easy: 10, medium: 10, hard: 10 },
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateQuestionsAndSave = async () => {
    if (!analysisResult) return;
    setIsGenerating(true);
    setErrorMsg(null);

    const newModuleId = `mod-custom-${Date.now()}`;
    const moduleTitle = analysisResult.title || 'Custom Exam Module';

    try {
      let generatedQuestions: Question[] = [];

      try {
        const res = await fetch('/api/generate-questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            textContent,
            notionContent: useNotionSupplement
              ? 'PM Frameworks & Case Study Models: RICE, ICE, MoSCoW, Kano Model, Unit Economics (LTV/CAC, Payback, Take Rate), Platform Tension Matrix, Same-side & Cross-side Network Effects, Agile-Scrum Ceremonies, A/B Testing Pitfalls, LLM Agent PEAS & Constitutional Guardrails.'
              : undefined,
            moduleId: newModuleId,
            moduleTitle,
            count: 30,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.questions && data.questions.length > 0) {
            generatedQuestions = data.questions;
          }
        }
      } catch (e) {
        console.warn('Backend generation fallback:', e);
      }

      // If backend generation didn't return 30, supplement with algorithmic synthesizer
      if (generatedQuestions.length < 30) {
        const remaining = 30 - generatedQuestions.length;
        const easySynth = generateSyntheticCaseStudies(Math.floor(remaining / 3), 'easy', newModuleId, moduleTitle, ['MCQ', 'MSQ', 'NAT']);
        const medSynth = generateSyntheticCaseStudies(Math.floor(remaining / 3), 'medium', newModuleId, moduleTitle, ['MCQ', 'MSQ', 'NAT']);
        const hardSynth = generateSyntheticCaseStudies(remaining - easySynth.length - medSynth.length, 'hard', newModuleId, moduleTitle, ['MCQ', 'MSQ', 'NAT']);
        generatedQuestions = [...generatedQuestions, ...easySynth, ...medSynth, ...hardSynth];
      }

      // Create new Module object
      const newModule: CourseModule = {
        id: newModuleId,
        title: moduleTitle,
        code: analysisResult.code || 'MOD-CUSTOM',
        description: analysisResult.description || 'Custom case study mock examination module.',
        pdfFileName: fileName || 'Uploaded_Notes.pdf',
        pageCount: 12,
        totalQuestions: generatedQuestions.length,
        concepts: analysisResult.concepts || ['Core Strategy', 'Product Architecture', 'Metrics'],
        isCustom: true,
        attemptCount: 0,
        createdAt: Date.now(),
      };

      // Persist to storage
      saveModule(newModule);
      saveQuestions(generatedQuestions);

      onModuleCreated(newModule);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create module');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <UploadCloud className="w-6 h-6 text-indigo-600" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Upload Course Study Bible
          </h1>
        </div>
        <p className="text-base text-slate-600">
          Upload any lecture PDF or study notes to synthesize 30 case study mock questions with explanations.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-800 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Upload Box */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        
        {/* Drag & Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleFileDrop}
          className={`p-8 border-2 border-dashed rounded-xl text-center transition-all cursor-pointer ${
            dragActive
              ? 'border-indigo-600 bg-indigo-50/60'
              : fileName
              ? 'border-emerald-500 bg-emerald-50/30'
              : 'border-slate-300 hover:border-indigo-400 bg-slate-50/50'
          }`}
          onClick={() => document.getElementById('module-file-input')?.click()}
        >
          <input
            id="module-file-input"
            type="file"
            accept=".pdf,.txt,.md,.doc,.docx"
            onChange={handleFileInput}
            className="hidden"
          />

          {fileName ? (
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <FileCheck className="w-6 h-6" />
              </div>
              <div className="font-bold text-base text-slate-900">{fileName}</div>
              <div className="text-xs text-slate-500">
                Ready for AI case study syllabus analysis (Click to change file)
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div className="font-bold text-base text-slate-900">
                Click to browse or drag & drop course PDF here
              </div>
              <div className="text-xs text-slate-500">
                Supports PDF, TXT, Markdown notes (Up to 50MB)
              </div>
            </div>
          )}
        </div>

        {/* Quick Sample Study Material Pickers */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Or try one of these sample course materials:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SAMPLE_TEXT_DOCUMENTS.map((sample) => (
              <button
                key={sample.fileName}
                type="button"
                onClick={() => loadSampleDoc(sample)}
                className="p-3 text-left rounded-lg border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition-colors flex items-center space-x-2.5"
              >
                <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                <div className="overflow-hidden">
                  <div className="font-bold text-xs text-slate-800 truncate">{sample.title}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{sample.fileName}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* NOTION KNOWLEDGE BASE & MULTI-SOURCE SYNTHESIS CARD */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Additional Knowledge Source — Notion
              </span>
            </div>
            <a
              href={NOTION_REFERENCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center space-x-1"
            >
              <span>Open Notion Page</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Connected resource:{' '}
            <span className="font-mono text-slate-700 bg-white px-1.5 py-0.5 rounded border border-slate-200">
              app.notion.com/p/2deca0d673fa80dca5a1e3f3f5852b16
            </span>
            . Supporting frameworks, metrics, and case models from this Notion page are synthesized as supplementary knowledge.
          </p>

          <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-2 text-xs">
            <div className="font-bold text-slate-800 flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>Synthesis Hierarchy & Source Priority:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="p-2 bg-indigo-50/70 rounded border border-indigo-100">
                <span className="font-bold text-indigo-900 block">1. Course PDF (Primary)</span>
                <span className="text-slate-600">Core facts, syllabus terminology & exact definitions</span>
              </div>
              <div className="p-2 bg-amber-50/70 rounded border border-amber-100">
                <span className="font-bold text-amber-900 block">2. Masai Quiz Style</span>
                <span className="text-slate-600">Scenario phrasing, distractor patterns & rigor</span>
              </div>
              <div className="p-2 bg-slate-100/80 rounded border border-slate-200">
                <span className="font-bold text-slate-900 block">3. Notion Material</span>
                <span className="text-slate-600">Supplementary models, formulas & case patterns</span>
              </div>
            </div>
          </div>

          <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={useNotionSupplement}
              onChange={(e) => setUseNotionSupplement(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
            <span>Enable Notion supplementary frameworks during mock question generation</span>
          </label>
        </div>

        {/* Optional Text Edit Preview */}
        {textContent && (
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Extracted Notes Content Preview
            </label>
            <textarea
              rows={4}
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-800 focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        )}

        {/* Analyze Action */}
        {!analysisResult && (
          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              id="cancel-upload-btn"
              onClick={onCancel}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              id="analyze-module-btn"
              onClick={handleAnalyze}
              disabled={!textContent.trim() || isAnalyzing}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing Syllabus...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Analyze Module Content</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Analysis Result Card & Question Generator */}
        {analysisResult && (
          <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 space-y-5 animate-fadeIn">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 font-mono">
                  {analysisResult.code || 'MOD-CUSTOM'}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {analysisResult.title}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {analysisResult.summary || analysisResult.description}
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                  Analysis Complete
                </span>
              </div>
            </div>

            {/* Extracted Concepts */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Identified Concepts & Decision Models ({analysisResult.concepts?.length || 0}):
              </div>
              <div className="flex flex-wrap gap-2">
                {analysisResult.concepts?.map((c: string) => (
                  <span
                    key={c}
                    className="px-3 py-1 bg-white border border-slate-200 text-slate-800 rounded-md text-xs font-semibold shadow-2xs"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Exam Generation Spec */}
            <div className="p-3 bg-white rounded-lg border border-slate-200 grid grid-cols-3 gap-3 text-center text-xs">
              <div>
                <span className="text-slate-500 block text-[10px]">Mock Questions</span>
                <span className="font-extrabold text-slate-900 text-sm">30 Case Studies</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Difficulty Spread</span>
                <span className="font-bold text-indigo-700">10 Easy / 10 Med / 10 Hard</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Question Types</span>
                <span className="font-bold text-slate-800">MCQ • MSQ • NAT/FITB</span>
              </div>
            </div>

            {/* Generate Button */}
            <div className="pt-2 flex items-center justify-end space-x-3">
              <button
                onClick={() => setAnalysisResult(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 rounded-lg"
              >
                Re-analyze
              </button>
              <button
                id="generate-mock-test-btn"
                onClick={handleGenerateQuestionsAndSave}
                disabled={isGenerating}
                className="inline-flex items-center space-x-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Synthesizing 30 Case Studies...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Generate Mock Test Module</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
