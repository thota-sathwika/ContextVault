
import { useEffect, useMemo, useState } from "react";
import {
  Activity, Brain, Database, Gauge, Search, Settings, MessageSquare,
  Clock, Zap, ArrowUpRight, ShieldCheck, CircleAlert, Menu, Bell,
  ChevronRight, LayoutDashboard, Plus, Trash2, Send, RefreshCw,
  GitBranch, BarChart3, Sparkles, Play, CheckCircle2, X,
  Bot, Cpu
} from "lucide-react";
import "./App.css";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8003";

const initialMemories = [
  { id: 1, content: "User prefers Python for backend development.", category: "Preference", status: "Active", accesses: 18 },
  { id: 2, content: "Project ContextVault uses FastAPI and MongoDB.", category: "Project", status: "Active", accesses: 14 },
  { id: 3, content: "User is building an AI agent memory platform.", category: "Project", status: "Active", accesses: 12 },
  { id: 4, content: "Previous experiment used an outdated retrieval strategy.", category: "Technical", status: "Outdated", accesses: 3 },
  { id: 5, content: "User prefers step-by-step development instructions.", category: "Preference", status: "Active", accesses: 21 },
];

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Agent Playground", icon: MessageSquare },
  { name: "Memory Explorer", icon: Brain },
  { name: "Memory Journey", icon: GitBranch },
  { name: "Memory Analytics", icon: BarChart3 },
  { name: "Sentry Trace Monitor", icon: Activity },
  { name: "Memory Optimizer", icon: Zap },
  { name: "Settings", icon: Settings },
];

const initialTraces = [
  { id: "TR-001", operation: "Memory Retrieval", duration: "124 ms", status: "Success", tokens: 320 },
  { id: "TR-002", operation: "Model Generation", duration: "842 ms", status: "Success", tokens: 780 },
  { id: "TR-003", operation: "Context Assembly", duration: "91 ms", status: "Success", tokens: 210 },
  { id: "TR-004", operation: "Tool Execution", duration: "1.2 s", status: "Warning", tokens: 0 },
];

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="section-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, change, color = "blue" }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}><Icon size={19} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-change">{change}</div>
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="empty-state">
      <Database size={28} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [backendStatus, setBackendStatus] = useState("Checking");
  const [databaseStatus, setDatabaseStatus] = useState("Checking");
  const [memories, setMemories] = useState(initialMemories);
  const [memorySearch, setMemorySearch] = useState("");
  const [newMemory, setNewMemory] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm ContextVault, your AI memory assistant. Ask me about your saved memories."
    }
  ]);
  const [optimizationDone, setOptimizationDone] = useState(false);
  const [optimized, setOptimized] = useState(false);
  const [selectedTrace, setSelectedTrace] = useState(null);
  const [notifications, setNotifications] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [conversationId, setConversationId] = useState(null);

  // Backend and MongoDB health checks
  useEffect(() => {
    let mounted = true;

    const checkBackend = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/health`);

        if (!response.ok) {
          throw new Error("Backend unavailable");
        }

        if (mounted) {
          setBackendStatus("Connected");
        }
      } catch (error) {
        console.error("Backend health check failed:", error);

        if (mounted) {
          setBackendStatus("Offline");
        }
      }

      try {
        const response = await fetch(`${API_BASE}/api/db-health`);

        if (!response.ok) {
          throw new Error("Database unavailable");
        }

        const data = await response.json();

        if (mounted) {
          setDatabaseStatus(
            data.status === "connected" ? "Connected" : "Error"
          );
        }
      } catch (error) {
        console.error("Database health check failed:", error);

        if (mounted) {
          setDatabaseStatus("Offline");
        }
      }
    };

    checkBackend();

    let interval;

    if (autoRefresh) {
      interval = setInterval(checkBackend, 15000);
    }

    return () => {
      mounted = false;

      if (interval) {
        clearInterval(interval);
      }
    };
  }, [autoRefresh]);

  const activeMemories = memories.filter(
    memory => memory.status === "Active"
  ).length;

  const filteredMemories = useMemo(
    () =>
      memories.filter(memory =>
        `${memory.content} ${memory.category} ${memory.status}`
          .toLowerCase()
          .includes(memorySearch.toLowerCase())
      ),
    [memories, memorySearch]
  );

  // Add memory to MongoDB
  const addMemory = async () => {
    if (!newMemory.trim()) return;

    try {
      const response = await fetch(`${API_BASE}/api/memories/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          content: newMemory.trim(),
          category: "General"
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not save memory.");
      }

      setMemories(prev => [
        {
          id: data.id,
          content: data.content,
          category: data.category,
          status: "Active",
          accesses: 0
        },
        ...prev
      ]);

      setNewMemory("");
    } catch (error) {
      alert(error.message);
    }
  };

  // Delete memory
  const deleteMemory = async id => {
    if (typeof id === "number") {
      setMemories(prev =>
        prev.filter(memory => memory.id !== id)
      );
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE}/api/memories/${id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Could not delete memory.");
      }

      setMemories(prev =>
        prev.filter(memory => memory.id !== id)
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // Gemini Agent Playground
  const sendMessage = async () => {
    const message = chatInput.trim();

    if (!message || chatLoading) return;

    setChatInput("");
    setChatError("");
    setChatLoading(true);

    setChatMessages(prev => [
      ...prev,
      { role: "user", text: message }
    ]);

    try {
      const response = await fetch(
        `${API_BASE}/api/memories/ask`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            query: message,
            top_k: 5,
            ...(conversationId
              ? { conversation_id: conversationId }
              : {})
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Gemini request failed."
        );
      }

      setConversationId(data.conversation_id);

      setChatMessages(prev => [
        ...prev,
        {
          role: "assistant",
          text: data.answer || "No answer returned.",
          results: data.sources || [],
          totalMatches: data.total_matches || 0,
          inputTokens: data.input_tokens || 0,
          outputTokens: data.output_tokens || 0,
          totalTokens: data.total_tokens || 0,
          model: data.model,
          conversationId: data.conversation_id
        }
      ]);
    } catch (error) {
      console.error("Agent request failed:", error);

      setChatError(error.message);

      setChatMessages(prev => [
        ...prev,
        {
          role: "assistant",
          text: `Request failed: ${error.message}`
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Demonstration optimizer
  const runOptimization = () => {
    setOptimizationDone(false);
    setOptimized(false);

    setTimeout(() => {
      setOptimized(true);
      setOptimizationDone(true);
    }, 700);
  };

  const clearConversation = () => {
    setChatMessages([]);
    setConversationId(null);
    setChatError("");
  };

  // Overview
    const renderOverview = () => (
    <>
      {/* Premium hero */}
      <section className="overview-hero">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkles size={14} />
            AI MEMORY INTELLIGENCE
            <span className="hero-live-indicator">
              <span className="status-dot green" /> WORKSPACE
            </span>
          </div>

          <h1>
            Your AI memory.
            <br />
            <span>Intelligently connected.</span>
          </h1>

          <p>
            Explore persistent memories, monitor agent activity and
            understand how your AI assistant uses context.
          </p>

          <div className="hero-actions">
            <button
              className="primary-btn"
              onClick={() => setActivePage("Agent Playground")}
            >
              <Play size={15} /> Launch AI Agent
            </button>

            <button
              className="hero-secondary-btn"
              onClick={() => setActivePage("Memory Explorer")}
            >
              <Database size={15} /> Explore Memories
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />

          <div className="hero-core">
            <Brain size={42} />
            <span>CV</span>
          </div>

          <div className="hero-node node-one">
            <Database size={16} />
          </div>
          <div className="hero-node node-two">
            <Zap size={16} />
          </div>
          <div className="hero-node node-three">
            <Bot size={16} />
          </div>
        </div>

        <div className="hero-decoration">CONTEXT / MEMORY / INTELLIGENCE</div>
      </section>

      {/* Section title */}
      <div className="overview-section-heading">
        <div>
          <div className="eyebrow">WORKSPACE SNAPSHOT</div>
          <h2>System overview</h2>
          <p>Your current memory and infrastructure status.</p>
        </div>

        <div className="overview-refresh">
          <span className="status-dot green" />
          Auto-refresh {autoRefresh ? "enabled" : "paused"}
        </div>
      </div>

      {/* KPI cards */}
      <div className="stats-grid overview-stats">
        <div className="overview-stat-card">
          <div className="overview-stat-top">
            <div className="stat-icon purple"><Brain size={19} /></div>
            <span className="overview-stat-tag">MEMORY</span>
          </div>
          <div className="overview-stat-value">
            {memories.length.toLocaleString()}
          </div>
          <div className="overview-stat-label">Total memory records</div>
          <div className="overview-stat-footer">
            <span className="stat-positive">
              <CheckCircle2 size={12} /> {activeMemories} active
            </span>
            <span>Current frontend records</span>
          </div>
        </div>

        <div className="overview-stat-card">
          <div className="overview-stat-top">
            <div className="stat-icon blue"><Activity size={19} /></div>
            <span className="overview-stat-tag">API</span>
          </div>
          <div className="overview-stat-value status-value">
            {backendStatus}
          </div>
          <div className="overview-stat-label">FastAPI backend</div>
          <div className="overview-stat-footer">
            <span className={backendStatus === "Connected" ? "stat-positive" : "stat-warning"}>
              <span className={`status-dot ${backendStatus === "Connected" ? "green" : "orange"}`} />
              {backendStatus === "Connected" ? "Connection verified" : "Connection check"}
            </span>
            <span>Health endpoint</span>
          </div>
        </div>

        <div className="overview-stat-card">
          <div className="overview-stat-top">
            <div className="stat-icon green"><Database size={19} /></div>
            <span className="overview-stat-tag">STORAGE</span>
          </div>
          <div className="overview-stat-value status-value">
            {databaseStatus}
          </div>
          <div className="overview-stat-label">MongoDB Atlas</div>
          <div className="overview-stat-footer">
            <span className={databaseStatus === "Connected" ? "stat-positive" : "stat-warning"}>
              <span className={`status-dot ${databaseStatus === "Connected" ? "green" : "orange"}`} />
              {databaseStatus === "Connected" ? "Database connected" : "Connection check"}
            </span>
            <span>Database health</span>
          </div>
        </div>

        <div className="overview-stat-card">
          <div className="overview-stat-top">
            <div className="stat-icon orange"><Zap size={19} /></div>
            <span className="overview-stat-tag">AI ENGINE</span>
          </div>
          <div className="overview-stat-value">Gemini</div>
          <div className="overview-stat-label">AI model integration</div>
          <div className="overview-stat-footer">
            <span className="stat-neutral">
              <Cpu size={12} /> API integrated
            </span>
            <span>Usage per response</span>
          </div>
        </div>
      </div>

      {/* Main dashboard panels */}
      <div className="content-grid overview-main-grid">
        <div className="panel overview-activity-panel">
          <div className="panel-header">
            <div>
              <div className="overview-panel-kicker">MEMORY INSIGHTS</div>
              <h3>Memory activity</h3>
              <p>Illustrative weekly activity visualization</p>
            </div>
            <span className="subtle-tag">Sample data</span>
          </div>

          <div className="activity-summary">
            <div>
              <strong>{memories.length}</strong>
              <span>Current records</span>
            </div>
            <div>
              <strong>{activeMemories}</strong>
              <span>Active records</span>
            </div>
          </div>

          <div className="bar-chart overview-bar-chart">
            {[42, 65, 48, 82, 58, 91, 70].map((height, i) => (
              <div className="bar-column" key={i}>
                <div className="bar-value">{height}</div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ height: `${height}%` }}
                  />
                </div>
                <span>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}</span>
              </div>
            ))}
          </div>

          <div className="chart-footnote">
            <span><span className="chart-legend-dot" /> Illustrative activity</span>
            <span>Not live telemetry</span>
          </div>
        </div>

        <div className="panel overview-health-panel">
          <div className="panel-header">
            <div>
              <div className="overview-panel-kicker">INFRASTRUCTURE</div>
              <h3>System health</h3>
              <p>Current application connectivity</p>
            </div>
            <div className="health-shield">
              <ShieldCheck size={20} />
            </div>
          </div>

          <div className="health-service-row">
            <div className="health-service-icon"><Activity size={16} /></div>
            <div className="health-service-info">
              <strong>Frontend</strong>
              <span>React application</span>
            </div>
            <span className="health-good">Operational</span>
          </div>

          <div className="health-service-row">
            <div className="health-service-icon"><Cpu size={16} /></div>
            <div className="health-service-info">
              <strong>FastAPI</strong>
              <span>Backend service</span>
            </div>
            <span className={backendStatus === "Connected" ? "health-good" : "health-warning"}>
              {backendStatus}
            </span>
          </div>

          <div className="health-service-row">
            <div className="health-service-icon"><Database size={16} /></div>
            <div className="health-service-info">
              <strong>MongoDB Atlas</strong>
              <span>Persistent storage</span>
            </div>
            <span className={databaseStatus === "Connected" ? "health-good" : "health-warning"}>
              {databaseStatus}
            </span>
          </div>

          <div className="health-service-row">
            <div className="health-service-icon"><Bot size={16} /></div>
            <div className="health-service-info">
              <strong>Gemini AI</strong>
              <span>Generative AI integration</span>
            </div>
            <span className="health-configured">Integrated</span>
          </div>

          <div className="health-service-row">
            <div className="health-service-icon"><Activity size={16} /></div>
            <div className="health-service-info">
              <strong>Sentry</strong>
              <span>Backend instrumentation</span>
            </div>
            <span className="health-configured">Configured</span>
          </div>

          <div className="health-footer-note">
            <CircleAlert size={14} />
            Integration status does not guarantee live service availability.
          </div>
        </div>
      </div>

      {/* Recent memories */}
      <div className="panel overview-recent-panel">
        <div className="panel-header">
          <div>
            <div className="overview-panel-kicker">MEMORY VAULT</div>
            <h3>Recent memory records</h3>
            <p>Latest records in the current frontend memory list</p>
          </div>

          <button
            className="text-action"
            onClick={() => setActivePage("Memory Explorer")}
          >
            View all <ArrowUpRight size={14} />
          </button>
        </div>

        {memories.length === 0 ? (
          <EmptyState
            title="Your memory vault is empty"
            description="Add your first memory to get started."
          />
        ) : (
          <div className="overview-recent-list">
            {memories.slice(0, 4).map(memory => (
              <div className="overview-recent-item" key={memory.id}>
                <div className="recent-memory-icon">
                  <Brain size={16} />
                </div>

                <div className="recent-memory-content">
                  <strong>{memory.content}</strong>
                  <span>{memory.category}</span>
                </div>

                <span className={`memory-status ${memory.status.toLowerCase()}`}>
                  {memory.status}
                </span>

                <span className="recent-access-count">
                  {memory.accesses} accesses
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="overview-quick-section">
        <div className="overview-section-heading">
          <div>
            <div className="eyebrow">GET STARTED</div>
            <h2>Explore your workspace</h2>
            <p>Jump directly into your ContextVault tools.</p>
          </div>
        </div>

        <div className="quick-grid">
          {[
            { name: "Agent Playground", icon: Bot, desc: "Chat with your AI agent" },
            { name: "Memory Explorer", icon: Brain, desc: "Search saved memories" },
            { name: "Memory Journey", icon: GitBranch, desc: "Explore the memory lifecycle" },
            { name: "Memory Analytics", icon: BarChart3, desc: "Inspect memory distribution" },
            { name: "Sentry Trace Monitor", icon: Activity, desc: "Review tracing integration" },
            { name: "Memory Optimizer", icon: Zap, desc: "Review optimization ideas" }
          ].map(item => (
            <button
              className="overview-quick-card"
              key={item.name}
              onClick={() => setActivePage(item.name)}
            >
              <div className="quick-card-icon">
                <item.icon size={19} />
              </div>
              <div className="quick-card-copy">
                <strong>{item.name}</strong>
                <span>{item.desc}</span>
              </div>
              <ArrowUpRight size={16} />
            </button>
          ))}
        </div>
      </div>
    </>
  );

  // Agent Playground
  const renderPlayground = () => (
    <>
      <SectionHeading
        eyebrow="AGENT / PLAYGROUND"
        title="Agent Playground"
        description="Ask questions and receive answers grounded in retrieved memories."
      />

      <div className="panel chat-panel">
        <div className="panel-header">
          <div className="agent-heading">
            <div className="agent-avatar">
              <Bot size={20} />
            </div>
            <div>
              <h3>ContextVault Agent</h3>
              <p>
                <span className="status-dot green" /> Gemini AI agent
              </p>
            </div>
          </div>

          <button
            className="icon-btn"
            onClick={clearConversation}
            title="Clear conversation"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        <div className="chat-messages">
          {chatMessages.map((message, index) => (
            <div
              className={`chat-message ${message.role}`}
              key={index}
            >
              <div className="message-avatar">
                {message.role === "assistant"
                  ? <Bot size={16} />
                  : "You"}
              </div>

              <div className="message-bubble">
                <div style={{ whiteSpace: "pre-wrap" }}>
                  {message.text}
                </div>

                {message.model && (
                  <div className="message-meta" style={{ marginTop: 12 }}>
                    <span>{message.model}</span>
                    <span>{message.totalTokens} tokens</span>
                    <span>{message.totalMatches} memories matched</span>
                  </div>
                )}

                {message.results?.length > 0 && (
                  <div className="message-sources" style={{ marginTop: 12 }}>
                    <strong>Retrieved memory sources</strong>

                    {message.results.map((item, i) => (
                      <div key={item.id || i} style={{ marginTop: 8 }}>
                        <small>
                          {item.category} · {item.relevance_score}% relevance
                        </small>
                        <p>{item.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {chatLoading && (
            <div className="chat-message assistant">
              <div className="message-avatar">
                <Bot size={16} />
              </div>
              <div className="message-bubble">
                Gemini is thinking...
              </div>
            </div>
          )}
        </div>

        {chatError && (
          <div className="health-note">
            <CircleAlert size={15} /> {chatError}
          </div>
        )}

        <form
          className="chat-input-row"
          onSubmit={e => {
            e.preventDefault();
            sendMessage();
          }}
        >
          <input
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            placeholder="Ask about something you saved..."
            disabled={chatLoading}
          />

          <button
            className="primary-btn"
            type="submit"
            disabled={chatLoading || !chatInput.trim()}
          >
            <Send size={16} /> Send
          </button>
        </form>

        <p className="demo-disclaimer">
          Powered by Gemini AI and MongoDB Atlas. Answers are based on retrieved saved memories.
        </p>
      </div>
    </>
  );

  // Memory Explorer
  const renderExplorer = () => (
    <>
      <SectionHeading
        eyebrow="MEMORY / EXPLORER"
        title="Memory Explorer"
        description="Search, inspect and manage your persistent memory records."
      />

      <div className="panel">
        <div className="memory-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              value={memorySearch}
              onChange={e => setMemorySearch(e.target.value)}
              placeholder="Search memories..."
            />
          </div>

          <span className="subtle-tag">
            {filteredMemories.length} records
          </span>
        </div>

        <form
          className="add-memory-row"
          onSubmit={e => {
            e.preventDefault();
            addMemory();
          }}
        >
          <input
            value={newMemory}
            onChange={e => setNewMemory(e.target.value)}
            placeholder="Enter a new memory..."
          />

          <button className="primary-btn" type="submit">
            <Plus size={16} /> Add memory
          </button>
        </form>

        <div className="memory-list">
          {filteredMemories.length === 0 ? (
            <EmptyState
              title="No memories found"
              description="Try another search or add a new memory."
            />
          ) : (
            filteredMemories.map(memory => (
              <div className="memory-item" key={memory.id}>
                <div className="memory-symbol">
                  <Brain size={18} />
                </div>

                <div className="memory-main">
                  <p>{memory.content}</p>
                  <div className="memory-meta">
                    <span>{memory.category}</span>
                    <span>{memory.accesses} accesses</span>
                  </div>
                </div>

                <span className={`memory-status ${memory.status.toLowerCase()}`}>
                  {memory.status}
                </span>

                <button
                  className="icon-btn danger"
                  onClick={() => deleteMemory(memory.id)}
                  title="Delete memory"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );

  // Memory Journey
  const renderJourney = () => (
    <>
      <SectionHeading
        eyebrow="MEMORY / JOURNEY"
        title="Memory Journey"
        description="Understand how information moves through an AI agent's memory pipeline."
      />

      <div className="panel">
        <div className="panel-header">
          <div>
            <h3>Memory lifecycle</h3>
            <p>Illustrative retrieval workflow</p>
          </div>
          <span className="subtle-tag">Workflow</span>
        </div>

        <div className="journey-flow">
          {[
            { icon: MessageSquare, title: "User Input", desc: "Incoming conversation" },
            { icon: Search, title: "Memory Search", desc: "Find relevant records" },
            { icon: Brain, title: "Context Assembly", desc: "Build agent context" },
            { icon: Cpu, title: "Model Processing", desc: "Generate response" },
            { icon: Database, title: "Memory Update", desc: "Store new information" }
          ].map((step, i) => (
            <div className="journey-step" key={step.title}>
              <div className="journey-icon">
                <step.icon size={22} />
              </div>
              <h4>{step.title}</h4>
              <p>{step.desc}</p>
              {i !== 4 && (
                <ChevronRight className="journey-arrow" size={20} />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3>Memory records</h3>
        <p className="panel-description">Current frontend records.</p>

        {memories.map(memory => (
          <div className="journey-record" key={memory.id}>
            <span className="timeline-dot" />
            <div>
              <strong>{memory.category}</strong>
              <p>{memory.content}</p>
            </div>
            <span className="memory-status active">
              {memory.status}
            </span>
          </div>
        ))}
      </div>
    </>
  );

  // Memory Analytics
  const renderAnalytics = () => (
    <>
      <SectionHeading
        eyebrow="INSIGHTS / ANALYTICS"
        title="Memory Analytics"
        description="Explore memory distribution, usage patterns and retrieval statistics."
      />

      <div className="stats-grid">
        <StatCard icon={Database} label="Stored Records" value={memories.length} change="Current frontend records" color="purple" />
        <StatCard icon={Activity} label="Active Records" value={activeMemories} change="Active records" color="green" />
        <StatCard icon={Clock} label="Retrieval Latency" value="Per request" change="Measured by backend" color="blue" />
        <StatCard icon={Zap} label="Token Usage" value="Per response" change="Gemini usage metadata" color="orange" />
      </div>

      <div className="content-grid">
        <div className="panel">
          <h3>Memory categories</h3>
          <p className="panel-description">
            Distribution of current records
          </p>

          {["Preference", "Project", "Technical", "General"].map(category => {
            const count = memories.filter(
              memory => memory.category === category
            ).length;

            const percent = memories.length
              ? count / memories.length * 100
              : 0;

            return (
              <div className="category-row" key={category}>
                <div>
                  <span>{category}</span>
                  <strong>{count}</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="panel">
          <h3>Memory status</h3>
          <p className="panel-description">
            Current record health
          </p>

          <div className="status-summary">
            <div className="status-number">
              {activeMemories}
              <span>Active</span>
            </div>

            <div className="status-number">
              {memories.length - activeMemories}
              <span>Outdated</span>
            </div>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${memories.length
                  ? activeMemories / memories.length * 100
                  : 0}%`
              }}
            />
          </div>
        </div>
      </div>
    </>
  );

  // Sentry Trace Monitor
  const renderTraces = () => (
    <>
      <SectionHeading
        eyebrow="OBSERVABILITY / SENTRY"
        title="Sentry Trace Monitor"
        description="Inspect agent execution spans, operations and token usage."
      />

      <div className="integration-banner">
        <Activity size={20} />
        <div>
          <strong>Sentry backend instrumentation configured</strong>
          <p>
            Verify live agent traces and AI spans in your Sentry project.
            The rows below are sample records, not live events.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon={Activity} label="Sample Traces" value="4" change="Demo records" color="blue" />
        <StatCard icon={Clock} label="Avg. Duration" value="564 ms" change="Sample calculation" color="green" />
        <StatCard icon={Zap} label="Sample Tokens" value="1,310" change="Illustrative usage" color="orange" />
        <StatCard icon={CircleAlert} label="Warnings" value="1" change="Sample record" color="purple" />
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h3>Recent agent spans</h3>
            <p>Click a row to inspect its details</p>
          </div>
          <span className="subtle-tag">Sample data</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Trace ID</th>
                <th>Operation</th>
                <th>Duration</th>
                <th>Tokens</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {initialTraces.map(trace => (
                <tr
                  key={trace.id}
                  onClick={() => setSelectedTrace(trace)}
                  className="clickable-row"
                >
                  <td>{trace.id}</td>
                  <td>{trace.operation}</td>
                  <td>{trace.duration}</td>
                  <td>{trace.tokens}</td>
                  <td>
                    <span className={`trace-status ${trace.status.toLowerCase()}`}>
                      {trace.status}
                    </span>
                  </td>
                  <td><ChevronRight size={16} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTrace && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedTrace(null)}
        >
          <div
            className="modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="icon-btn modal-close"
              onClick={() => setSelectedTrace(null)}
            >
              <X size={18} />
            </button>

            <h3>Trace details</h3>
            <p className="panel-description">{selectedTrace.id}</p>

            <div className="detail-row">
              <span>Operation</span>
              <strong>{selectedTrace.operation}</strong>
            </div>

            <div className="detail-row">
              <span>Duration</span>
              <strong>{selectedTrace.duration}</strong>
            </div>

            <div className="detail-row">
              <span>Tokens</span>
              <strong>{selectedTrace.tokens}</strong>
            </div>

            <div className="detail-row">
              <span>Status</span>
              <strong>{selectedTrace.status}</strong>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // Memory Optimizer
  const renderOptimizer = () => (
    <>
      <SectionHeading
        eyebrow="INTELLIGENCE / OPTIMIZER"
        title="Memory Optimizer"
        description="Explore ways to reduce redundant context and improve retrieval efficiency."
      />

      <div className="panel optimizer-intro">
        <div className="optimizer-icon">
          <Sparkles size={25} />
        </div>

        <div>
          <h3>Memory optimization analysis</h3>
          <p>
            Run a demonstration analysis on the current memory records.
            This does not modify your data.
          </p>
        </div>

        <button className="primary-btn" onClick={runOptimization}>
          <Play size={15} /> Analyze memories
        </button>
      </div>

      {optimizationDone && (
        <div className="panel">
          <div className="success-heading">
            <CheckCircle2 size={20} />
            <h3>Demo analysis completed</h3>
          </div>

          <p className="panel-description">
            Suggestions are illustrative and not validated against real model usage.
          </p>

          <div className="optimization-result">
            <div>
              <strong>Review outdated records</strong>
              <p>Check whether older technical memories are still relevant.</p>
            </div>
            <span className="subtle-tag">Review</span>
          </div>

          <div className="optimization-result">
            <div>
              <strong>Remove duplicate information</strong>
              <p>Compare similar project records before merging.</p>
            </div>
            <span className="subtle-tag">Suggested</span>
          </div>

          <div className="optimization-result">
            <div>
              <strong>Use relevance-based retrieval</strong>
              <p>Prioritize relevant memories instead of loading every record.</p>
            </div>
            <span className="subtle-tag">Suggested</span>
          </div>
        </div>
      )}

      <div className="panel">
        <h3>Optimization pipeline</h3>

        <div className="pipeline-list">
          {[
            "Collect memory records",
            "Evaluate relevance",
            "Identify redundancy",
            "Suggest retrieval improvements",
            "Compare before and after"
          ].map((step, i) => (
            <div className="pipeline-step" key={step}>
              <span>{i + 1}</span>
              {step}
              <span className="pipeline-state">
                {optimizationDone ? "Reviewed" : "Pending"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );

  // Settings
  const renderSettings = () => (
    <>
      <SectionHeading
        eyebrow="WORKSPACE / CONFIGURATION"
        title="Settings"
        description="Manage your ContextVault preferences and integrations."
      />

      <div className="panel settings-panel">
        <h3>General preferences</h3>

        <div className="setting-row">
          <div>
            <strong>Notifications</strong>
            <p>Show in-app activity notifications.</p>
          </div>

          <button
            className={`toggle ${notifications ? "on" : ""}`}
            onClick={() => setNotifications(!notifications)}
          >
            <span />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>Automatic status refresh</strong>
            <p>Check backend connectivity periodically.</p>
          </div>

          <button
            className={`toggle ${autoRefresh ? "on" : ""}`}
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <span />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>Backend URL</strong>
            <p>{API_BASE}</p>
          </div>
          <span className="subtle-tag">{backendStatus}</span>
        </div>
      </div>

      <div className="panel settings-panel">
        <h3>Integrations</h3>

        <div className="setting-row">
          <div>
            <strong>MongoDB Atlas</strong>
            <p>Persistent memory database.</p>
          </div>

          <span className={`memory-status ${databaseStatus === "Connected" ? "active" : "outdated"}`}>
            {databaseStatus}
          </span>
        </div>

        <div className="setting-row">
          <div>
            <strong>Sentry Agent Tracing</strong>
            <p>
              Backend SDK and Google GenAI instrumentation configured;
              verify traces in Sentry.
            </p>
          </div>

          <span className="memory-status active">Configured</span>
        </div>

        <div className="setting-row">
          <div>
            <strong>Gemini AI</strong>
            <p>Google Gemini model integration.</p>
          </div>

          <span className="memory-status active">Integrated</span>
        </div>
      </div>
    </>
  );

  const pages = {
    "Overview": renderOverview,
    "Agent Playground": renderPlayground,
    "Memory Explorer": renderExplorer,
    "Memory Journey": renderJourney,
    "Memory Analytics": renderAnalytics,
    "Sentry Trace Monitor": renderTraces,
    "Memory Optimizer": renderOptimizer,
    "Settings": renderSettings
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "" : "collapsed"}`}>
        <div className="brand">
          <div className="brand-mark">
            <Brain size={21} />
          </div>

          {sidebarOpen && (
            <div>
              <strong>ContextVault</strong>
              <span>MEMORY INTELLIGENCE</span>
            </div>
          )}
        </div>

        {sidebarOpen && (
          <div className="nav-label">WORKSPACE</div>
        )}

        <nav className="side-nav">
          {navigation.map(item => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""}`}
              onClick={() => setActivePage(item.name)}
              title={item.name}
            >
              <item.icon size={18} />

              {sidebarOpen && <span>{item.name}</span>}

              {activePage === item.name && sidebarOpen && (
                <span className="nav-indicator" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">CV</div>

          {sidebarOpen && (
            <div>
              <strong>Developer Workspace</strong>
              <span>Local environment</span>
            </div>
          )}
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={19} />
            </button>

            <div className="breadcrumb">
              Workspace <ChevronRight size={14} />
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <span className={`connection-pill ${backendStatus === "Connected" ? "connected" : ""}`}>
              <span className="status-dot" /> {backendStatus}
            </span>

            <button className="icon-btn" title="Notifications">
              <Bell size={18} />
            </button>

            <div className="top-avatar">CV</div>
          </div>
        </header>

        <div className="page-content">
          {pages[activePage]()}

          <footer className="footer">
            <span>ContextVault</span>
            <span>AI Agent Memory Intelligence Platform</span>
            <span>Development Preview</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
