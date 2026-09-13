import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cloud,
  Code2,
  Database,
  Gauge,
  GitBranch,
  KeyRound,
  Layers3,
  Lock,
  Route,
  ServerCog,
  ShieldCheck,
  TimerReset,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Architecture", href: "#architecture" },
  { label: "Documentation", href: "#documentation" },
];

const trustItems = [
  { icon: ShieldCheck, title: "Secure API Access" },
  { icon: TimerReset, title: "Built-in Rate Limiting" },
  { icon: GitBranch, title: "Intelligent Load Balancing" },
  { icon: BarChart3, title: "Real-time Request Logs" },
];

const featureCards = [
  {
    icon: Route,
    title: "API Gateway",
    text: "Centralize request control, routing rules, and traffic policies in one place.",
  },
  {
    icon: KeyRound,
    title: "API Key Authentication",
    text: "Protect every route with secure API key verification and consistent access control.",
  },
  {
    icon: TimerReset,
    title: "Rate Limiting",
    text: "Apply global and per-route throttling to keep services responsive and protected.",
  },
  {
    icon: Database,
    title: "Response Caching",
    text: "Reduce backend overhead and improve latency with Redis-backed response caching.",
  },
  {
    icon: GitBranch,
    title: "Load Balancing",
    text: "Distribute traffic across healthy upstream services with failover-aware routing.",
  },
  {
    icon: Activity,
    title: "Health Checks",
    text: "Track service health and route traffic away from unhealthy endpoints automatically.",
  },
  {
    icon: BarChart3,
    title: "Request Logging",
    text: "Capture detailed request traces, latency, cache hits, and downstream status data.",
  },
  {
    icon: Layers3,
    title: "Developer Dashboard",
    text: "Monitor throughput, logs, and gateway activity from a unified operational view.",
  },
];

const steps = [
  "Client",
  "API Gateway",
  "Authentication",
  "Rate Limiting / Cache",
  "Load Balancer",
  "Target API",
];

const architectureNodes = [
  { label: "Frontend", tone: "soft" },
  { label: "Netlify", tone: "soft" },
  { label: "AWS EC2", tone: "soft" },
  { label: "Node.js / Express API Gateway", tone: "strong" },
  { label: "MongoDB", tone: "data" },
  { label: "Redis", tone: "data" },
  { label: "Kafka", tone: "data" },
  { label: "Target APIs", tone: "neutral" },
];

export default function LandingPage() {
  return (
    <div className="saas-landing">
      <header className="landing-header">
        <nav className="landing-nav">
          <div className="brand-wrap">
            <div className="brand-mark">O</div>
            <div className="brand-text">
              <span className="brand-name">Obsidian</span>
              <span className="brand-subname">Gateway</span>
            </div>
          </div>

          <div className="nav-links">
            {navLinks.map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </div>

          <div className="nav-actions">
            <Link to="/login" className="btn btn-ghost nav-btn">
              Login
            </Link>
            <Link to="/signup" className="btn btn-primary nav-btn">
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      <main className="landing-main">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow-badge">
              <span className="status-dot" />
              Unified API infrastructure
            </div>

            <h1>Build, Secure &amp; Scale APIs Without the Infrastructure Headache</h1>

            <p className="hero-subtitle">
              Obsidian Gateway centralizes authentication, rate limiting, caching, load balancing,
              request logging, and health monitoring so your teams can ship faster without
              duplicating backend plumbing.
            </p>

            <div className="hero-cta-row">
              <Link to="/signup" className="btn btn-primary hero-btn">
                Get Started <ArrowRight size={16} />
              </Link>
              <a href="#architecture" className="btn btn-ghost hero-btn">
                Explore Dashboard
              </a>
            </div>

            <div className="hero-tags">
              <span>API key auth</span>
              <span>Rate limiting</span>
              <span>Redis cache</span>
              <span>Health checks</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card">
              <div className="card-topbar">
                <span className="traffic-dot" />
                <span className="traffic-dot muted-dot" />
                <span className="traffic-dot soft-dot" />
              </div>

              <div className="request-header">
                <span>GET /gateway/users</span>
                <span className="request-status">200 OK</span>
              </div>

              <div className="request-meta">
                <span>x-api-key: •••••••••••••</span>
              </div>

              <div className="request-flow">
                <div className="flow-line">
                  <span>Authentication</span>
                  <span className="flow-check">
                    <CheckCircle2 size={14} />
                  </span>
                </div>
                <div className="flow-line">
                  <span>Rate Limit Check</span>
                  <span className="flow-check">
                    <CheckCircle2 size={14} />
                  </span>
                </div>
                <div className="flow-line">
                  <span>Load Balancer</span>
                  <span className="flow-check">
                    <CheckCircle2 size={14} />
                  </span>
                </div>
                <div className="flow-line">
                  <span>Target API</span>
                  <span className="flow-check">
                    <CheckCircle2 size={14} />
                  </span>
                </div>
                <div className="flow-line">
                  <span>Response</span>
                  <span className="flow-check">
                    <CheckCircle2 size={14} />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="trust-strip" aria-label="product value highlights">
          {trustItems.map(({ icon: Icon, title }) => (
            <div key={title} className="trust-item">
              <div className="trust-icon">
                <Icon size={17} />
              </div>
              <span>{title}</span>
            </div>
          ))}
        </section>

        <section className="feature-section" id="features">
          <div className="section-heading">
            <span className="section-kicker">Core capabilities</span>
            <h2>Everything your platform team needs to manage API traffic with confidence.</h2>
          </div>

          <div className="feature-grid">
            {featureCards.map(({ icon: Icon, title, text }) => (
              <article key={title} className="feature-card">
                <div className="feature-icon">
                  <Icon size={19} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="flow-section" id="how-it-works">
          <div className="section-heading narrow">
            <span className="section-kicker">How it works</span>
            <h2>A transparent request flow from client to upstream service.</h2>
          </div>

          <div className="flow-steps">
            {steps.map((step, index) => (
              <div key={step} className="flow-step">
                <div className="flow-node">
                  <span>{index + 1}</span>
                </div>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="architecture-section" id="architecture">
          <div className="section-heading narrow">
            <span className="section-kicker">System architecture</span>
            <h2>Built for real-world infrastructure, observability, and API operations.</h2>
          </div>

          <div className="architecture-diagram">
            {architectureNodes.map((node, index) => (
              <div key={node.label} className={`arch-node arch-${node.tone}`}>
                <span>{node.label}</span>
                {index < architectureNodes.length - 1 && <div className="arch-arrow">↓</div>}
              </div>
            ))}
          </div>
        </section>

        <section className="developer-section" id="documentation">
          <div className="developer-copy">
            <span className="section-kicker">Developer experience</span>
            <h2>Ship integrations in minutes, not days.</h2>
            <p>
              Use a single gateway entry point to enforce policies, inspect traffic, and manage
              infrastructure without duplicating security and routing logic across services.
            </p>

            <ul className="developer-points">
              <li>
                <CheckCircle2 size={16} /> Secure by default
              </li>
              <li>
                <CheckCircle2 size={16} /> Observability built in
              </li>
              <li>
                <CheckCircle2 size={16} /> Route policy at the gateway
              </li>
            </ul>
          </div>

          <div className="code-panel">
            <div className="code-header">
              <span className="code-pill">Terminal</span>
              <span className="code-status">ready</span>
            </div>
            <pre>
{`curl -H "x-api-key: YOUR_API_KEY" \\
  https://your-gateway-url/api`}
            </pre>
          </div>
        </section>

        <section className="cta-section">
          <div className="cta-box">
            <div>
              <span className="section-kicker">Ready to deploy</span>
              <h2>Turn API complexity into a managed platform your team can trust.</h2>
            </div>
            <div className="cta-actions">
              <Link to="/signup" className="btn btn-primary hero-btn">
                Create Workspace
              </Link>
              <Link to="/login" className="btn btn-ghost hero-btn">
                Login
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>Obsidian Gateway</span>
        <span>API gateway infrastructure</span>
      </footer>
    </div>
  );
}
