import { useState } from "react"
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  Loader2,
  LockKeyhole,
  Terminal,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { Input } from "@/components/ui/input"

type Step = "auth" | "generate" | "reveal"
type AuthMode = "signin" | "signup"

function generateApiKey() {
  const hex = (n: number) =>
    Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("")
  return `qk_live_${hex(16)}_${hex(16)}`
}

const GOOGLE_ICON = (
  <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
)

const GITHUB_ICON = (
  <svg className="size-4 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.565 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
)

const DOC_OPTIONS = ["AGENTS.md", "CLAUDE.md", "Markdown"]

function getExamples(key: string) {
  const auth = key || "$QUILT_API_KEY"
  return [
    {
      label: "HEALTH CHECK",
      code: `curl -X GET "https://quilt.sh/health"`,
    },
    {
      label: "CREATE A CONTAINER",
      code: `curl -X POST "https://quilt.sh/api/containers" \\
  -H "Authorization: Bearer ${auth}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "my-container",
    "image": "prod",
    "command": ["sleep", "3600"],
    "auto_start": true
  }'`,
    },
    {
      label: "EXEC IN CONTAINER",
      code: `curl -X POST "https://quilt.sh/api/containers/my-container/exec" \\
  -H "Authorization: Bearer ${auth}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "command": ["sh", "-lc", "cat > /tmp/demo.sh <<'\\''EOF'\\''\\necho hello from Quilt\\nhostname\\npwd\\nEOF\\nsh /tmp/demo.sh"]
  }'`,
    },
  ]
}

export function Auth2Api() {
  const [step, setStep] = useState<Step>("auth")
  const [mode, setMode] = useState<AuthMode>("signin")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState("")
  const [keyName, setKeyName] = useState("my-key")
  const [copied, setCopied] = useState(false)
  const [copiedBlock, setCopiedBlock] = useState<number | null>(null)
  const [docsOpen, setDocsOpen] = useState(false)

  async function fake(ms: number) {
    return new Promise((r) => setTimeout(r, ms))
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault()
    if (mode === "signup" && password !== confirm) {
      setError("Passwords do not match.")
      return
    }
    setError("")
    setLoading(true)
    await fake(700)
    setLoading(false)
    setStep("generate")
  }

  async function handleOAuth() {
    setLoading(true)
    await fake(600)
    setLoading(false)
    setStep("generate")
  }

  async function handleGenerate() {
    setLoading(true)
    await fake(900)
    const k = generateApiKey()
    setApiKey(k)
    setCopied(false)
    setLoading(false)
    setStep("reveal")
  }

  async function copyText(text: string, done: () => void) {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement("textarea")
      ta.value = text
      ta.style.cssText = "position:fixed;opacity:0"
      document.body.appendChild(ta)
      ta.select()
      document.execCommand("copy")
      document.body.removeChild(ta)
    }
    done()
  }

  const prefix = apiKey ? `...${apiKey.slice(-4)}` : ""
  const maxW = step === "reveal" ? "max-w-[900px]" : "max-w-[420px]"

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background: "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(120,120,180,0.04) 0%, transparent 70%)",
        }}
      />

      {/* Wordmark */}
      <div className="relative mb-8 flex items-center gap-2">
        <div className="flex size-7 items-center justify-center rounded-lg bg-white/10">
          <Terminal className="size-3.5 text-foreground/80" />
        </div>
        <span className="text-sm font-semibold tracking-tight text-foreground/80">Quilt</span>
      </div>

      <div className={`relative w-full transition-all duration-300 ${maxW}`}>
        <GlassCard>

          {/* ── AUTH ─────────────────────────────────────────────── */}
          {step === "auth" && (
            <div className="animate-fade-in">
              <div className="mb-7 flex flex-col items-center text-center">
                <div className="mb-4 flex size-10 items-center justify-center rounded-xl" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <LockKeyhole className="size-4 text-foreground/60" strokeWidth={1.7} />
                </div>
                <h1 className="text-[22px] font-semibold tracking-tight text-foreground">
                  {mode === "signin" ? "Sign in to Quilt" : "Create your account"}
                </h1>
                <p className="mt-1.5 text-[13px] text-muted-foreground">
                  {mode === "signin" ? "Sign in to generate your API key." : "Create an account to get your API key."}
                </p>
              </div>

              {/* Tab toggle */}
              <div className="mb-6 flex gap-1 rounded-xl p-1" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
                {(["signin", "signup"] as AuthMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setMode(m); setError("") }}
                    className="flex-1 rounded-lg py-2 text-[13px] font-medium transition-all duration-150"
                    style={mode === m
                      ? { background: "rgba(255,255,255,0.09)", color: "hsl(var(--foreground))", boxShadow: "0 1px 4px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)" }
                      : { color: "hsl(var(--muted-foreground))" }}
                  >
                    {m === "signin" ? "Sign in" : "Sign up"}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAuth} className="flex flex-col gap-3">
                {error && (
                  <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/[0.08] px-3 py-2.5 text-[13px] text-red-400">
                    <AlertTriangle className="size-3.5 shrink-0" />
                    {error}
                  </div>
                )}
                <Input id="email" type="email" label="Email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <Input id="password" type="password" label="Password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                {mode === "signup" && (
                  <Input id="confirm" type="password" label="Confirm password" placeholder="Confirm your password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
                )}
                <Button type="submit" variant="silver" size="lg" className="mt-1 w-full rounded-xl" disabled={loading}>
                  {loading
                    ? <><Loader2 className="size-4 animate-spin" /> Verifying…</>
                    : <>{mode === "signin" ? "Continue" : "Create account"} <ArrowRight className="size-4" /></>}
                </Button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-[12px] text-muted-foreground">or</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="flex flex-col gap-2">
                {[
                  { icon: GOOGLE_ICON, label: "Continue with Google" },
                  { icon: GITHUB_ICON, label: "Continue with GitHub" },
                ].map(({ icon, label }) => (
                  <button key={label} type="button" onClick={handleOAuth} disabled={loading}
                    className="flex h-10 w-full items-center justify-center gap-2.5 rounded-xl border border-border text-[13px] font-medium text-muted-foreground transition-colors duration-150 hover:border-white/[0.12] hover:bg-white/[0.03] hover:text-foreground disabled:opacity-50">
                    {icon}{label}
                  </button>
                ))}
              </div>

              <div className="mt-5 flex justify-center">
                <button type="button" onClick={() => setStep("generate")} disabled={loading}
                  className="text-[12px] text-muted-foreground/50 transition-colors hover:text-muted-foreground disabled:opacity-50">
                  Skip authentication →
                </button>
              </div>
            </div>
          )}

          {/* ── GENERATE ─────────────────────────────────────────── */}
          {step === "generate" && (
            <div className="animate-fade-in">
              <div className="mb-7 flex flex-col items-center text-center">
                <div className="mb-4 flex size-10 items-center justify-center rounded-xl" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <KeyRound className="size-4 text-foreground/60" strokeWidth={1.7} />
                </div>
                <h1 className="text-[22px] font-semibold tracking-tight text-foreground">Generate API key</h1>
                <p className="mt-1.5 text-[13px] text-muted-foreground">
                  Authenticated as <span className="font-medium text-foreground/70">{email || "user@example.com"}</span>
                </p>
              </div>

              <div className="mb-6 flex items-start gap-2.5 rounded-xl p-4 text-[13px] text-yellow-300/70" style={{ background: "rgba(234,179,8,0.06)", border: "1px solid rgba(234,179,8,0.15)" }}>
                <AlertTriangle className="mt-px size-4 shrink-0 text-yellow-400/80" strokeWidth={1.6} />
                <span>Your API key will only be shown once. Store it somewhere safe immediately.</span>
              </div>

              <Button variant="silver" size="lg" className="w-full rounded-xl" onClick={handleGenerate} disabled={loading}>
                {loading
                  ? <><Loader2 className="size-4 animate-spin" /> Generating…</>
                  : <>Generate API key <KeyRound className="size-4" /></>}
              </Button>
            </div>
          )}

          {/* ── REVEAL ───────────────────────────────────────────── */}
          {step === "reveal" && (
            <div className="animate-fade-in flex gap-8">

              {/* LEFT */}
              <div className="flex w-[340px] shrink-0 flex-col">
                {/* Header */}
                <div className="mb-6 flex flex-col items-center text-center">
                  <div className="mb-4 flex size-14 items-center justify-center rounded-2xl" style={{ background: "rgba(52,199,89,0.12)", border: "1px solid rgba(52,199,89,0.22)" }}>
                    <Check className="size-6 text-green-400" strokeWidth={2.5} />
                  </div>
                  <h1 className="text-[22px] font-semibold tracking-tight text-foreground">API Key Created</h1>
                  <p className="mt-1.5 text-[13px] text-muted-foreground">
                    Copy it now — you won't be able to see it again.
                  </p>
                </div>

                {/* Warning */}
                <div className="mb-4 flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-[13px] text-yellow-300/70" style={{ background: "rgba(234,179,8,0.07)", border: "1px solid rgba(234,179,8,0.15)" }}>
                  <AlertTriangle className="size-3.5 shrink-0 text-yellow-400/80" strokeWidth={1.6} />
                  <span>Remember to store your keys safely.</span>
                </div>

                {/* Key box */}
                <div className="mb-4 flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-foreground/60">Your API Key</span>
                  <div className="flex items-center gap-2 rounded-xl px-3.5 py-3" style={{ background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <code className="flex-1 truncate font-mono text-[12.5px] text-foreground/80">{apiKey}</code>
                    <button type="button" onClick={() => copyText(apiKey, () => { setCopied(true); setTimeout(() => setCopied(false), 1800) })}
                      className="flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground" aria-label="Copy key">
                      {copied ? <Check className="size-3.5 text-green-400" /> : <Copy className="size-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Name · Prefix · Agent Docs */}
                <div className="mb-5 grid grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-[12px] text-foreground/50">Name:</span>
                    <input
                      type="text"
                      value={keyName}
                      onChange={(e) => setKeyName(e.target.value)}
                      className="w-full bg-transparent font-mono text-[13px] text-foreground/80 outline-none border-b border-white/10 pb-0.5 focus:border-white/30 transition-colors"
                      aria-label="Key name"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[12px] text-foreground/50">Prefix:</span>
                    <span className="font-mono text-[13px] text-foreground/50">{prefix}</span>
                  </div>
                  <div className="relative flex flex-col gap-1">
                    <div className="flex items-center gap-1">
                      <span className="text-[12px] text-foreground/50">Agent Docs:</span>
                      <button
                        type="button"
                        onClick={() => setDocsOpen((o) => !o)}
                        className="flex items-center text-foreground/50 transition-colors hover:text-foreground/80"
                        aria-expanded={docsOpen}
                      >
                        <ChevronDown className={`size-3 shrink-0 transition-transform duration-150 ${docsOpen ? "rotate-180" : ""}`} />
                      </button>
                    </div>
                    {docsOpen && (
                      <div className="absolute top-full left-0 z-10 mt-1 w-36 overflow-hidden rounded-lg py-1" style={{ background: "rgba(20,20,26,0.98)", border: "1px solid rgba(255,255,255,0.09)", boxShadow: "0 8px 24px rgba(0,0,0,0.5)" }}>
                        {DOC_OPTIONS.map((doc) => (
                          <button
                            key={doc}
                            type="button"
                            className="flex w-full items-center px-3 py-2 text-[12px] text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground"
                          >
                            {doc}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <Button variant="silver" size="lg" className="w-full rounded-xl" onClick={() => copyText(apiKey, () => { setCopied(true); setTimeout(() => setCopied(false), 1800) })}>
                  {copied ? <><Check className="size-4 text-green-400" /> Copied</> : <><Copy className="size-4" /> Copy API Key</>}
                </Button>
              </div>

              {/* Vertical divider */}
              <div className="w-px self-stretch bg-border" />

              {/* RIGHT */}
              <div className="flex min-w-0 flex-1 flex-col gap-4">
                <div>
                  <p className="text-[14px] font-medium text-foreground/80">Quick start</p>
                </div>

                {/* Stacked examples */}
                {getExamples(apiKey).map((ex, i) => (
                  <div key={ex.label} className="flex flex-col gap-1.5">
                    <span className="text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground/50">
                      {ex.label}
                    </span>
                    <div className="relative rounded-xl" style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <button
                        type="button"
                        onClick={() => copyText(ex.code, () => { setCopiedBlock(i); setTimeout(() => setCopiedBlock(null), 1800) })}
                        className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-md text-muted-foreground/40 transition-colors hover:bg-white/[0.08] hover:text-foreground"
                        aria-label={`Copy ${ex.label}`}
                      >
                        {copiedBlock === i ? <Check className="size-3 text-green-400" /> : <Copy className="size-3" />}
                      </button>
                      <pre className="overflow-x-auto p-3.5 pr-9">
                        <code className="font-mono text-[11.5px] leading-relaxed text-foreground/60">{ex.code}</code>
                      </pre>
                    </div>
                  </div>
                ))}

                {/* Footer */}
                <p className="mt-1 text-[12px] text-muted-foreground/40">
                  See the <span className="text-muted-foreground/70 underline underline-offset-2 cursor-pointer hover:text-foreground transition-colors">full docs</span> for all available endpoints.
                </p>
              </div>

            </div>
          )}

        </GlassCard>

        <p className="mt-5 text-center text-[12px] text-muted-foreground/40">
          {step === "auth" && "By continuing, you agree to Quilt's Terms of Service."}
          {step === "generate" && "Keys are scoped to your account and can be revoked at any time."}
          {step === "reveal" && "Manage your keys anytime in the Quilt dashboard."}
        </p>
      </div>
    </div>
  )
}
