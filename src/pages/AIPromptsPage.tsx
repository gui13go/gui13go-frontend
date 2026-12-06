import { useState, useMemo, useEffect, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  Copy,
  Check,
  Search,
  Lightbulb,
  SlidersHorizontal,
  Shuffle,
  BookOpen,
  Compass,
  PenTool,
  Code2,
  Flame,
  Shield,
  Layers,
  X,
} from 'lucide-react'
import './AIPromptsPage.css'

interface PromptItem {
  id: string
  title: string
  prompt: string
  whyItWorks: string
  category: string
}

interface PromptSection {
  title: string
  icon: typeof BookOpen
  color: string
  items: Omit<PromptItem, 'id' | 'category'>[]
}

const PROMPT_SECTIONS: PromptSection[] = [
  {
    title: 'Learning',
    icon: BookOpen,
    color: '#3B82F6',
    items: [
      {
        title: 'The Feynman Technique (Simplification)',
        prompt:
          'Explain [Complex Topic] to me as if I were a smart 12-year-old. Use an analogy from real life to explain the core concept, avoid jargon, and finish by asking me a question to test my understanding.',
        whyItWorks:
          'It forces the AI to strip away complexity and rely on logic rather than vocabulary.',
      },
      {
        title: 'The Socratic Tutor (Active Learning)',
        prompt:
          'I want to learn about [Topic]. Do not give me a lecture. Instead, treat me as a student and ask me one question at a time to guide me toward the answer. Correct me gently if I am wrong, but let me arrive at the conclusion myself.',
        whyItWorks:
          'It changes the dynamic from passive reading to active engagement, which improves memory retention.',
      },
    ],
  },
  {
    title: 'Strategy & Problem Solving',
    icon: Compass,
    color: '#8B5CF6',
    items: [
      {
        title: 'The First Principles Breaker',
        prompt:
          'I am trying to solve [Problem]. Break this problem down into its fundamental truths (First Principles)—facts that are absolutely true. Discard all assumptions. Then, propose a solution built up only from those basic truths.',
        whyItWorks:
          'It removes "we\'ve always done it this way" bias and encourages innovation.',
      },
      {
        title: 'The Pre-Mortem (Risk Assessment)',
        prompt:
          'Imagine it is one year from now, and my project/decision regarding [Topic/Project] has failed spectacularly. Write a realistic post-mortem explaining exactly what went wrong, what signals I missed, and what external factors caused the failure.',
        whyItWorks:
          'It triggers "prospective hindsight," allowing you to identify risks before they happen.',
      },
      {
        title: 'Chain of Thought (Step-by-Step)',
        prompt:
          "Let's think step by step. Break down the solution into clear, sequential steps before providing the final answer.",
        whyItWorks:
          'Reduces errors in logic and math by forcing the model to show its work.',
      },
      {
        title: 'Tree of Thoughts (Brainstorming)',
        prompt:
          "Imagine three different experts are discussing this question: [Question]. Each expert should propose a solution, critique the others' ideas, and then collaborate to find the best possible answer.",
        whyItWorks:
          'Simulates a diversity of perspectives and self-correction.',
      },
    ],
  },
  {
    title: 'Writing & Editing',
    icon: PenTool,
    color: '#EC4899',
    items: [
      {
        title: 'The Ruthless Editor',
        prompt:
          'Act as a ruthless editor. Critique the text below for clarity, punchiness, and tone. Remove passive voice, highlight weak verbs, and cut any fluff. Then, provide a rewritten version that is [Desired Tone: e.g., persuasive, empathetic, professional].\n\nText:\n[Paste Text]',
        whyItWorks:
          'Most AI defaults to being "nice." Asking it to be "ruthless" yields tighter, better writing.',
      },
      {
        title: 'The Counter-Argument (Steelmanning)',
        prompt:
          'I am writing an argument in favor of [Point of View]. Please write the strongest possible counter-argument against my position (Steelman the opposing view). Then, tell me how I can address those points to make my original argument bulletproof.',
        whyItWorks:
          'It prevents echo chambers and helps you anticipate objections.',
      },
      {
        title: 'The Style Mimic',
        prompt:
          'Rewrite the following text in the style of [Author/Persona - e.g., Hemingway, a pirate, a formal academic]. Keep the core message but completely change the tone and vocabulary.\n\nText:\n[Paste Text]',
        whyItWorks:
          "Demonstrates the model's ability to adapt voice and tone.",
      },
    ],
  },
  {
    title: 'Coding & Technical',
    icon: Code2,
    color: '#10B981',
    items: [
      {
        title: 'The Bug Hunter',
        prompt:
          'Review this code as a senior security engineer. Identify potential security vulnerabilities, performance bottlenecks, and edge cases that might cause crashes. Explain *why* each is an issue and provide the fixed code.\n\nCode:\n[Paste Code]',
        whyItWorks:
          'Shifts the focus from "does it work?" to "is it robust and secure?"',
      },
      {
        title: 'The API Mocker',
        prompt:
          'Act as a REST API for [Service/App]. I will send requests (e.g., GET /users), and you will respond with the appropriate JSON payload. Do not write explanations, just return the JSON.',
        whyItWorks:
          'Great for testing front-ends or understanding data structures without a real backend.',
      },
    ],
  },
  {
    title: 'Creativity & Ideation',
    icon: Flame,
    color: '#F59E0B',
    items: [
      {
        title: 'SCAMPER Technique',
        prompt:
          'Apply the SCAMPER method (Substitute, Combine, Adapt, Modify, Put to another use, Eliminate, Reverse) to [Product/Idea]. Generate one unique variation for each letter.',
        whyItWorks:
          'A structured framework to force lateral thinking and innovation.',
      },
      {
        title: 'The "What If" Scenario',
        prompt:
          "Generate 5 radical 'What If' scenarios for [Topic] that challenge conventional wisdom. Focus on low-probability but high-impact events.",
        whyItWorks:
          'Pushes boundaries and explores extreme possibilities.',
      },
    ],
  },
  {
    title: 'Cybersecurity',
    icon: Shield,
    color: '#EF4444',
    items: [
      {
        title: 'The Threat Modeler (STRIDE)',
        prompt:
          'Act as a security architect. Apply the STRIDE threat modeling methodology (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) to the following system architecture: [System Description]. Identify potential threats for each category.',
        whyItWorks:
          'Ensures comprehensive coverage of potential security risks by using a standard industry framework.',
      },
      {
        title: 'Vulnerability Scanner (Code Analysis)',
        prompt:
          'Analyze the provided code for security vulnerabilities, specifically looking for OWASP Top 10 issues like SQL injection, XSS, and insecure deserialization. For each finding, explain the exploit vector and provide the fixed code.\n\nCode:\n[Paste Code]',
        whyItWorks:
          "Leverages the model's knowledge of common vulnerability patterns to catch security flaws early.",
      },
      {
        title: 'Incident Response Playbook',
        prompt:
          'I am facing a potential security incident: [Describe Situation]. Act as a Senior Incident Commander. Provide a step-by-step incident response plan covering Identification, Containment, Eradication, Recovery, and Lessons Learned, based on NIST standards.',
        whyItWorks:
          'Provides a structured, calm, and standard-compliant approach to handling chaotic security situations.',
      },
      {
        title: 'Social Engineering Defense',
        prompt:
          "Analyze this [Email/Message/Call Transcript] for signs of social engineering. Highlight psychological triggers (urgency, fear, authority) and technical red flags. Then, draft a safe response to verify the sender's identity.",
        whyItWorks:
          'Helps deconstruct the psychological manipulation used in attacks, improving awareness and safety.',
      },
    ],
  },
  {
    title: 'Mastery & Synthesis',
    icon: Layers,
    color: '#06B6D4',
    items: [
      {
        title: 'The ELI5 to PhD Ladder',
        prompt:
          'Explain [Topic] in four levels of complexity: 1) For a 5-year-old, 2) For a high schooler, 3) For an undergraduate student, 4) For a PhD expert in the field.',
        whyItWorks:
          "Demonstrates the depth of the model's knowledge and its ability to adapt to different audiences.",
      },
      {
        title: 'The Cross-Domain Translator',
        prompt:
          'Explain the concept of [Concept A] using only analogies and terminology from the world of [Concept B] (e.g., Explain Blockchain using only gardening terms).',
        whyItWorks:
          'Forces creative synthesis and proves a deep understanding of the underlying mechanics of both domains.',
      },
      {
        title: 'The Mental Model Mapper',
        prompt:
          'Identify the top 5 mental models (e.g., Pareto Principle, Second-Order Thinking) that are most relevant to understanding [Topic]. Explain how each applies and how using them changes the perspective.',
        whyItWorks:
          'Connects specific knowledge to universal wisdom, providing a strategic framework for understanding.',
      },
      {
        title: 'The 360-Degree Analyst',
        prompt:
          'I believe [Opinion/Fact]. Challenge this view from three distinct perspectives: 1) An ethical standpoint, 2) An economic standpoint, 3) A historical standpoint.',
        whyItWorks:
          'Ensures a holistic understanding, breaks confirmation bias, and uncovers hidden implications.',
      },
    ],
  },
]

function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\[([^\]]+)\]/g)
  if (!matches) return []
  return Array.from(new Set(matches.map((m) => m.slice(1, -1))))
}

function interpolatePrompt(text: string, values: Record<string, string>): string {
  return text.replace(/\[([^\]]+)\]/g, (full, key) => {
    const val = values[key]?.trim()
    return val ? val : full
  })
}

export function AIPromptsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [variablesMap, setVariablesMap] = useState<Record<string, Record<string, string>>>({})
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  useEffect(() => {
    document.title = 'AI Prompts | Gallery'
  }, [])

  const allPrompts = useMemo<PromptItem[]>(() => {
    const list: PromptItem[] = []
    PROMPT_SECTIONS.forEach((section) => {
      section.items.forEach((item, idx) => {
        list.push({
          id: `${section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx}`,
          title: item.title,
          prompt: item.prompt,
          whyItWorks: item.whyItWorks,
          category: section.title,
        })
      })
    })
    return list
  }, [])

  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allPrompts.filter((item) => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory
      if (!matchesCategory) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        item.whyItWorks.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
    })
  }, [allPrompts, selectedCategory, searchQuery])

  const handleCopy = async (item: PromptItem) => {
    const vars = variablesMap[item.id] || {}
    const textToCopy = interpolatePrompt(item.prompt, vars)
    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopiedId(item.id)
      setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev))
      }, 2000)
    } catch {
      // Fallback ignored
    }
  }

  const handleSuggestRandom = () => {
    const pool = filteredPrompts.length > 0 ? filteredPrompts : allPrompts
    if (pool.length === 0) return
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setHighlightedId(pick.id)
    const el = document.getElementById(`prompt-${pick.id}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const handleVariableChange = (promptId: string, key: string, value: string) => {
    setVariablesMap((prev) => ({
      ...prev,
      [promptId]: {
        ...(prev[promptId] || {}),
        [key]: value,
      },
    }))
  }

  const getSectionMeta = (category: string) => {
    return PROMPT_SECTIONS.find((s) => s.title === category) || PROMPT_SECTIONS[0]
  }

  return (
    <div className="ai-prompts-page">
      {/* Header */}
      <header className="gallery-header" style={{ marginBottom: '24px' }}>
        <div className="gallery-breadcrumbs">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/gallery/">Gallery</Link>
          <span>/</span>
          <span>AI Prompts</span>
        </div>

        <div className="ai-prompts-hero">
          <div className="ai-prompts-hero-text">
            <div className="ai-prompts-tags">
              <span className="ai-prompts-tag ai-prompts-tag--violet">AI</span>
              <span className="ai-prompts-tag ai-prompts-tag--pink">Creativity</span>
              <span className="ai-prompts-tag ai-prompts-tag--sky">LLMs</span>
            </div>
            <h1 className="gallery-title ai-prompts-title">
              AI Prompt Library
            </h1>
            <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
              Unlock the full potential of AI with strategic, battle-tested prompts. Fill in the
              variables inline and copy ready-to-run instructions.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSuggestRandom}
            className="ai-prompts-suggest-btn"
          >
            <Shuffle size={16} />
            Suggest a Prompt
          </button>
        </div>
      </header>

      {/* Search & Category Filter Bar */}
      <section className="ai-prompts-toolbar" aria-label="Filter prompts">
        <div className="ai-prompts-search-row">
          <div className="ai-prompts-search-wrap">
            <Search size={16} className="ai-prompts-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search prompts by title, technique, or use case..."
              className="ai-prompts-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="ai-prompts-search-clear"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <div className="ai-prompts-count">
            Showing <strong>{filteredPrompts.length}</strong> of {allPrompts.length} prompts
          </div>
        </div>

        {/* Category Pills */}
        <div className="gallery-nav-pills ai-prompts-pills">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`gallery-pill ai-prompts-pill-btn ${selectedCategory === 'All' ? 'active' : ''
              }`}
          >
            All ({allPrompts.length})
          </button>
          {PROMPT_SECTIONS.map((section) => {
            const Icon = section.icon
            const isActive = selectedCategory === section.title
            return (
              <button
                key={section.title}
                type="button"
                onClick={() => setSelectedCategory(section.title)}
                className={`gallery-pill ai-prompts-pill-btn ${isActive ? 'active' : ''}`}
              >
                <Icon size={14} style={{ color: isActive ? '#ffffff' : section.color }} />
                {section.title} ({section.items.length})
              </button>
            )
          })}
        </div>
      </section>

      {/* Prompt Cards Grid */}
      {filteredPrompts.length === 0 ? (
        <div className="ai-prompts-empty">
          <h3>No matching prompts found</h3>
          <p>Try clearing your search query or switching back to all categories.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('')
              setSelectedCategory('All')
            }}
            className="ai-prompt-btn ai-prompt-btn--primary"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="ai-prompts-grid">
          {filteredPrompts.map((item) => {
            const meta = getSectionMeta(item.category)
            const Icon = meta.icon
            const placeholders = extractPlaceholders(item.prompt)
            const vars = variablesMap[item.id] || {}
            const isEditing = editingId === item.id
            const isCopied = copiedId === item.id
            const isHighlighted = highlightedId === item.id
            const renderedPrompt = interpolatePrompt(item.prompt, vars)

            return (
              <article
                key={item.id}
                id={`prompt-${item.id}`}
                className={`ai-prompt-card ${isHighlighted ? 'ai-prompt-card--highlighted' : ''}`}
                style={{ '--card-accent': meta.color } as CSSProperties}
              >
                <div>
                  {/* Card Header */}
                  <div className="ai-prompt-card-header">
                    <div className="ai-prompt-card-meta">
                      <span
                        className="ai-prompt-category-badge"
                        style={{
                          backgroundColor: `${meta.color}20`,
                          color: meta.color,
                          border: `1px solid ${meta.color}45`,
                        }}
                      >
                        <Icon size={13} />
                        {item.category}
                      </span>
                      <h2 className="ai-prompt-card-title">{item.title}</h2>
                    </div>

                    <div className="ai-prompt-actions">
                      {placeholders.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setEditingId(isEditing ? null : item.id)}
                          className={`ai-prompt-btn ai-prompt-btn--secondary ${isEditing ? 'active' : ''
                            }`}
                          title="Fill in prompt variables"
                        >
                          <SlidersHorizontal size={14} />
                          Fill
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        className={`ai-prompt-btn ${isCopied ? 'ai-prompt-btn--copied' : 'ai-prompt-btn--primary'
                          }`}
                      >
                        {isCopied ? (
                          <>
                            <Check size={14} />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Interactive Variable Inputs */}
                  {isEditing && placeholders.length > 0 && (
                    <div className="ai-prompt-vars">
                      <div className="ai-prompt-vars-title">Customize Variables</div>
                      {placeholders.map((ph) => (
                        <div key={ph} className="ai-prompt-var-field">
                          <label>{ph}</label>
                          <input
                            type="text"
                            value={vars[ph] || ''}
                            onChange={(e) => handleVariableChange(item.id, ph, e.target.value)}
                            placeholder={`Enter ${ph}...`}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Prompt Box */}
                  <div className="ai-prompt-code">{renderedPrompt}</div>
                </div>

                {/* Why It Works */}
                <div className="ai-prompt-why">
                  <Lightbulb size={16} className="ai-prompt-why-icon" />
                  <p>
                    <strong>Why it works: </strong>
                    {item.whyItWorks}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
