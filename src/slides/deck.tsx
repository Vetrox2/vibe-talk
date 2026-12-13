import { motion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { PUBLIC_URL } from '../config'
import type { AppId, Panel } from '../lib/types'
import { QUIZ } from '../quiz'
import { asset, CountUp, Code, QR, R, Slide, useLive, useStep } from './ui'
import { Flow, JoinCounter, SideProjectVsBusiness, TopicSlots, Ladder, McpPlug, PollResult, QuizStage, RatingResult, VotesIn, XRay } from './visuals'

export type SlideDef = {
  id: string
  section: string
  /** Number of build steps (clicks) on this slide. */
  steps: number
  /** What the phones show, per build step. */
  panel?: Panel | ((step: number) => Panel)
  notes: string
  render: () => ReactNode
}

const YES_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]
const HANDS = [
  { value: 'all', label: 'Yes, all of it' },
  { value: 'some', label: 'Some of it' },
  { value: 'none', label: 'No, AI writes it' },
]
const NEED_Q = 'If AI writes the code, do you still need to know programming?'

const wait = (title: string): Panel => ({ kind: 'wait', title })

/** Shows public/<src> if it exists, otherwise the animated fallback. */
function ImageOr({ src, children }: { src: string; children: ReactNode }) {
  const [state, setState] = useState<'loading' | 'ok' | 'missing'>('loading')
  useEffect(() => {
    const img = new Image()
    img.onload = () => setState('ok')
    img.onerror = () => setState('missing')
    img.src = asset(src)
  }, [src])
  if (state === 'loading') return null
  return state === 'ok' ? <ImageSlide src={src} label="" /> : <div className="slide" style={{ padding: 0 }}>{children}</div>
}

/** Full-screen image (meme / photo) with no text. Placeholder until the file is added. */
function ImageSlide({ src, label, pad = 40 }: { src: string; label: string; pad?: number }) {
  const [missing, setMissing] = useState(false)
  return (
    <div className="slide" style={{ padding: pad, alignItems: 'center', justifyContent: 'center' }}>
      {missing ? (
        <div style={{ width: '70%', height: '70%', border: '4px dashed var(--line)', borderRadius: 28, display: 'grid', placeItems: 'center', color: 'var(--dim)', fontSize: 34, textAlign: 'center' }}>
          <div>
            {label}
            <div className="mono" style={{ fontSize: 26, marginTop: 12 }}>public/{src}</div>
          </div>
        </div>
      ) : (
        <motion.img src={asset(src)} alt={label} onError={() => setMissing(true)} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      )}
    </div>
  )
}



function VideoSlide({ app, label }: { app: AppId; label: string }) {
  return (
    <div className="slide" style={{ padding: '96px 90px 56px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 26 }}>
        <div>
          <div className="kicker">Version {app}</div>
          <div style={{ fontSize: 60, fontWeight: 800 }}>{label}</div>
        </div>
        <div style={{ fontSize: 34, color: 'var(--amber)', fontWeight: 600 }}>📱 Version {app} is on your phone. Try to break it.</div>
      </div>
      <video
        src={asset(`video/${app}.mp4`)}
        autoPlay
        muted
        playsInline
        controls
        style={{ width: '100%', flex: 1, minHeight: 0, borderRadius: 20, background: '#000', border: '2px solid var(--line)' }}
      />
    </div>
  )
}

function RateSlide({ app }: { app: AppId }) {
  return (
    <Slide kicker={`Version ${app}`} title="Rate it." sub="On your phone: look, function, ease of use. 1 to 5. 30 seconds.">
      <div style={{ display: 'flex', gap: 80, alignItems: 'center' }}>
        <VotesIn prefix={`rate-${app}-`} />
      </div>
    </Slide>
  )
}

function Stat({ value, decimals = 0, suffix = '%', label, color = 'var(--teal)', at = 0, size }: { value: number; decimals?: number; suffix?: string; label: ReactNode; color?: string; at?: number; size?: number }) {
  const step = useStep()
  return (
    <R at={at}>
      <div className="big-num" style={{ color, fontSize: size }}>
        <CountUp to={value} decimals={decimals} suffix={suffix} start={step >= at} />
      </div>
      <div className="big-label">{label}</div>
    </R>
  )
}

function Items({ items, focus = true, start = 0 }: { items: ReactNode[]; focus?: boolean; start?: number }) {
  return (
    <div className="items">
      {items.map((it, i) => (
        <R key={i} at={start + i} focus={focus}>
          <div className="item">
            <span className="num">{String(i + 1).padStart(2, '0')}</span>
            <span>{it}</span>
          </div>
        </R>
      ))}
    </div>
  )
}

function Compare() {
  const { votes } = useLive()
  const pct = (id: string) => {
    const vs = votes.filter((v) => v.poll_id === id)
    return vs.length ? Math.round((vs.filter((v) => v.value === 'yes').length / vs.length) * 100) : null
  }
  const a = pct('need-1')
  const b = pct('need-2')
  return (
    <div style={{ display: 'flex', gap: 120, fontSize: 40, color: 'var(--muted)' }}>
      <div>
        At the start: <b style={{ color: 'var(--text)', fontSize: 80 }}>{a === null ? '–' : `${a}%`}</b> yes
      </div>
      <div>
        Now: <b style={{ color: 'var(--teal)', fontSize: 80 }}>{b === null ? '–' : `${b}%`}</b> yes
      </div>
    </div>
  )
}

const ARCH_TEST = `describe('architecture rules', () => {
  it('components never call fetch', () => {
    expect(src).not.toMatch(/fetch\\(/)
    expect(src).not.toMatch(/services\\/nbp/)
  })
  it('services contain no React code', () => {
    expect(src).not.toMatch(/from 'react'/)
  })
  it('only the NBP client calls fetch', () => {
    expect(callers).toEqual(['services/nbp/client.ts'])
  })
  it('no rate literals in payroll code', () => {
    for (const n of ['0.0976', '0.09', '0.32'])
      expect(src).not.toMatch(n)
  })
})`

const CLAUDE_MD = `# NettoPL – rules for the agent
## Architecture
- Components only render props. No logic inside.
- All calculations are pure functions in /services.
- Rates and limits live only in /config.
## Style
- TypeScript strict. No 'any'.
- Every service has unit tests.
## Never
- Never call fetch outside /services/nbp.`

export const DECK: SlideDef[] = [
  {
    id: 'hello',
    section: 'Hello',
    steps: 1,
    panel: wait('You are in! Look at the big screen.'),
    notes: "Hey everyone! Scan the code on the screen, you'll need it for the rest of the talk.",
    render: () => (
      <>
        <ImageSlide src="img/hello.jpg" label="Hello" />
        <div style={{ position: 'absolute', right: 50, bottom: 50, textAlign: 'center', background: 'var(--bg)', padding: 14, borderRadius: 24 }}>
          <QR text={PUBLIC_URL} size={300} />
          <div style={{ marginTop: 8 }}>
            <JoinCounter />
          </div>
        </div>
      </>
    ),
  },
  {
    id: 'shirt',
    section: 'Hello',
    steps: 1,
    panel: wait('You are in! Look at the big screen.'),
    notes: "Last week I won the vibe coding master's T-shirt,",
    render: () => (
      <>
        <ImageSlide src="img/me-shirt.jpg" label="Me in the shirt" />
        <div style={{ position: 'absolute', right: 50, bottom: 50, background: 'var(--bg)', padding: 12, borderRadius: 20 }}>
          <QR text={PUBLIC_URL} size={170} />
        </div>
      </>
    ),
  },
  {
    id: 'topic',
    section: 'Hello',
    steps: 1,
    notes: "so today's topic just had to be vibe coding… again.",
    render: () => (
      <ImageOr src="img/topic.jpg">
        <TopicSlots />
      </ImageOr>
    ),
  },
  {
    id: 'last-week',
    section: 'Recap',
    steps: 1,
    notes: "Kuba covered the basics last week, so here's a quick recap.",
    render: () => <ImageSlide src="img/last-week.png" label="Last week's presenter" pad={300} />,
  },
  {
    id: 'recap-karpathy',
    section: 'Recap',
    steps: 3,
    notes: "In 2023, Andrej Karpathy said that English is the hottest new programming language. [▶] Two years later, he called it vibe coding: you give in to the vibes and accept whatever the AI writes. [▶] By the end of 2025, Collins made it the word of the year.",
    render: () => (
      <Slide kicker="Last week, in 20 seconds" title="Vibe coding.">
        <div className="grid3">
          {[
            ['Jan 2023', '"English is the hottest new programming language."', 'var(--teal)'],
            ['Feb 2025', 'Karpathy names it: vibe coding.', 'var(--amber)'],
            ['Nov 2025', 'Collins: word of the year.', 'var(--coral)'],
          ].map(([d, t, c], i) => (
            <R at={i} key={d} focus>
              <div className="card" style={{ borderColor: c as string, minHeight: 300 }}>
                <div className="mono" style={{ fontSize: 36, color: c as string, marginBottom: 20 }}>
                  {d}
                </div>
                <p style={{ fontSize: 40, color: 'var(--text)' }}>{t}</p>
              </div>
            </R>
          ))}
        </div>
      </Slide>
    ),
  },
  {
    id: 'recap-ladder',
    section: 'Recap',
    steps: 4,
    notes: "Kuba also showed how the tools evolved. First there was autocomplete. It just suggested the rest of your line. [▶] Then came chat. You asked a question and pasted the answer into your code. [▶] And now we have agents. They open files, change the code and run tests by themselves. [▶] At Google, about three quarters of new code is already written by AI, but engineers still review it.",
    render: () => {
      return (
        <Slide kicker="Last week" title="From autocomplete to agents." size="md">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 520px', gap: 70, alignItems: 'end' }}>
            <Ladder
              rungs={[
                { title: 'Autocomplete', text: 'finishes your line', color: 'var(--dim)' },
                { title: 'Chat', text: 'you copy the answer', color: 'var(--amber)' },
                { title: 'Agent', text: 'edits, runs, tests', color: 'var(--teal)' },
              ]}
            />
            <Stat at={3} value={75} label={<>of new code at Google is AI-generated <i>and approved by engineers</i>.</>} color="var(--teal)" />
          </div>
          <div className="src">Sundar Pichai, Google Cloud Next, 22 April 2026</div>
        </Slide>
      )
    },
  },
  {
    id: 'business',
    section: 'Recap',
    steps: 1,
    notes: "But most vibe-coded projects end like this: two users, you and a friend you forced to try it. In a company, it's different. The code has to keep working for years, and other people have to maintain it. So today: how vibe coding is done in real work, so it lasts.",
    render: () => (
      <ImageOr src="img/business.jpg">
        <SideProjectVsBusiness />
      </ImageOr>
    ),
  },
  {
    id: 'hook',
    section: 'Recap',
    steps: 2,
    notes: "Last week was about vibe coding. [▶] Today it's about agentic engineering. That means not just one prompt and good vibes, but a whole process around the AI. But first, a quick question.",
    render: () => (
      <Slide center>
        <R at={0}>
          <div className="title" style={{ color: 'var(--dim)' }}>
            Last week: vibe coding.
          </div>
        </R>
        <R at={1}>
          <div className="title" style={{ fontSize: 124, marginTop: 30 }}>
            Today: <span className="hl-teal">agentic engineering.</span>
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'hands',
    section: 'Start',
    steps: 2,
    panel: { kind: 'poll', id: 'hands', question: 'Do you still write all your code by hand?', options: HANDS },
    notes: "Do you still write all your code by hand? Vote on your phone. [▶] Here are the results.",
    render: () => (
      <Slide kicker="Quick question" title="Do you still write all your code by hand?" size="md">
        <R at={1}>
          <PollResult pollId="hands" options={HANDS} />
        </R>
      </Slide>
    ),
  },
  {
    id: 'confession',
    section: 'Start',
    steps: 2,
    notes: "Me? I haven't written code by hand in about ten months. I just talk to the AI. [▶] So here's an uncomfortable question.",
    render: () => (
      <Slide kicker="A confession" center>
        <R at={0}>
          <div className="title" style={{ fontSize: 108 }}>
            I haven't written code by hand
          </div>
        </R>
        <R at={0}>
          <div className="title hl-amber" style={{ fontSize: 108 }}>
            for 10 months.
          </div>
        </R>
        <R at={1}>
          <div className="sub" style={{ fontSize: 52 }}>
            So what exactly is my job?
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'need-1',
    section: 'Trust',
    steps: 2,
    panel: { kind: 'poll', id: 'need-1', question: NEED_Q, options: YES_NO },
    notes: "If the AI writes the code, do you still need to know how to program? Vote now. [▶] And it turns out developers aren't sure either.",
    render: () => (
      <Slide kicker="Take a side" title={NEED_Q} size="md">
        <R at={1}>
          <PollResult pollId="need-1" options={YES_NO} />
        </R>
      </Slide>
    ),
  },
  {
    id: 'stat-83',
    section: 'Trust',
    steps: 1,
    notes: "In this year's Stack Overflow survey, 83 percent of developers said they use AI tools. But that doesn't mean they trust them.",
    render: () => (
      <Slide kicker="Adoption" source="Stack Overflow Developer Survey 2026 (30,903 responses)">
        <Stat value={83} label="of developers use AI tools." />
      </Slide>
    ),
  },
  {
    id: 'stat-trust',
    section: 'Trust',
    steps: 2,
    notes: "Only 48 percent trust what it writes, and only when it's easy to check. [▶] For important decisions, it's just 6.6 percent.",
    render: () => (
      <Slide kicker="Trust" source="Stack Overflow Developer Survey 2026">
        <div className="grid2" style={{ gap: 120 }}>
          <Stat at={0} value={48} label="trust AI output when it's easy to verify" color="var(--amber)" />
          <Stat at={1} value={6.6} decimals={1} label="trust it for important decisions" color="var(--coral)" />
        </div>
      </Slide>
    ),
  },
  {
    id: 'stat-verify',
    section: 'Trust',
    steps: 2,
    notes: "And here's the strange part. 96 percent don't fully trust AI code, [▶] but only 48 percent always check it before committing.",
    render: () => (
      <Slide kicker="The verification gap" source="Sonar, State of Code Developer Survey, January 2026 (1,100+ developers)">
        <div className="grid2" style={{ gap: 120 }}>
          <Stat at={0} value={96} label="don't fully trust AI-generated code" color="var(--coral)" />
          <Stat at={1} value={48} label="always check it before committing" color="var(--amber)" />
        </div>
      </Slide>
    ),
  },
  {
    id: 'test-it',
    section: 'Trust',
    steps: 1,
    notes: "So instead of guessing, let's test it ourselves.",
    render: () => (
      <Slide center>
        <div className="title" style={{ fontSize: 170 }}>
          So let's <span className="hl-amber">test it.</span>
        </div>
      </Slide>
    ),
  },
  {
    id: 'nettopl',
    section: 'Experiment',
    steps: 4,
    notes: "I built the same app three times with the same AI. It's NettoPL, a calculator that turns gross salary into net salary in Poland. Each version got the same three tasks. [▶] First, the basic calculator. [▶] Then the 50 percent author's costs. [▶] And finally, currency conversion with the NBP API. Let's start with the simplest approach.",
    render: () => (
      <Slide kicker="The experiment" title={<>Same app. Same AI. <span className="hl-teal">3 ways.</span></>} size="md">
        <div className="grid3">
          {[
            ['1', 'Gross → net', 'young-person relief, higher work costs'],
            ['2', 'KUP50', "50% author's costs"],
            ['3', 'Currency', 'live rates from the NBP API'],
          ].map(([n, t, s], i) => (
            <R at={i + 1} key={n} focus>
              <div className="card" style={{ minHeight: 280 }}>
                <div className="mono hl-teal" style={{ fontSize: 34 }}>
                  prompt {n}
                </div>
                <h3 style={{ marginTop: 14 }}>{t}</h3>
                <p>{s}</p>
              </div>
            </R>
          ))}
        </div>
      </Slide>
    ),
  },
  {
    id: 'prompt-a',
    section: 'Experiment',
    steps: 2,
    notes: "Version A got a vibe prompt: a few sentences about what the app should do, and its name. No stack, no rules. [▶] The only technical detail is that it's frontend only.",
    render: () => {
      const step = useStep()
      return (
        <Slide kicker="Version A" kickerColor="var(--coral)" title="The vibe prompt." size="md">
          <div className="prompt">
            Build me a web app: a gross-to-net salary calculator for Poland. I want to enter my gross salary and see how much I will actually get. It should show a breakdown for the whole year, month by month, so I can see where the money goes from gross to net. It should take into account the tax relief for young people and the higher work costs when working away from the place of residence.
            {'\n'}Name it NettoPL.
            {'\n'}
            <motion.span initial={false} animate={{ backgroundColor: step >= 1 ? 'rgba(240,122,90,0.3)' : 'rgba(0,0,0,0)', color: step >= 1 ? '#f07a5a' : '#f3efe6' }} style={{ borderRadius: 6 }}>
              [app is frontend only, no backend, all state kept in the browser]
            </motion.span>
          </div>
          <R at={1}>
            <div className="foot" style={{ marginTop: 26, fontSize: 30 }}>
              + 2 short follow-ups: "Add KUP50" · "Add currency conversion with the NBP API"
            </div>
          </R>
        </Slide>
      )
    },
  },
  {
    id: 'video-a',
    section: 'Experiment',
    steps: 1,
    panel: { kind: 'app', app: 'A' },
    notes: "On the screen, you can see Claude Opus 5.5 writing the code for version A. I paste in the three tasks one by one, and it builds them. Meanwhile, the finished app is on your phones, so go ahead and test it. See how it works and try to break it.",
    render: () => <VideoSlide app="A" label="Three vibe prompts, sped up" />,
  },
  {
    id: 'rate-a',
    section: 'Experiment',
    steps: 1,
    panel: { kind: 'rate', app: 'A' },
    notes: "Time's up. Did anyone find a bug? Now rate it on your phone.",
    render: () => <RateSlide app="A" />,
  },
  {
    id: 'meme-senior',
    section: 'Experiment',
    steps: 1,
    notes: "So how do you write a better prompt? A lot of people start like this. But telling the AI it's a senior developer doesn't make it one. It works better when you tell it how an engineer would build the app.",
    render: () => <ImageSlide src="img/senior.gif" label="Me telling Claude: you're a senior web developer" />,
  },
  {
    id: 'prompt-b',
    section: 'Experiment',
    steps: 4,
    notes: "That's what I did in version B. First, the stack: React, shadcn and Animate UI. [▶] Then the architecture: simple components, logic separate from the UI, and all the rates in one config file. [▶] Then acceptance criteria, so the result can be checked. [▶] And finally, the tax rules I researched myself.",
    render: () => (
      <Slide kicker="Version B" title="The engineer's prompt." size="md">
        <div>
          {[
            { at: 0, c: 'var(--teal)', label: 'STACK', chips: ['React', 'shadcn/ui', 'Animate UI', 'frontend only'] },
            { at: 1, c: 'var(--amber)', label: 'ARCHITECTURE', chips: ['dumb UI components', 'UI separated from services', 'pure calculation functions', 'rates in one config module'] },
            { at: 2, c: 'var(--coral)', label: 'ACCEPTANCE CRITERIA', chips: ['gross = contributions + tax + net', 'yearly total = sum of months', 'change a rate → changes everywhere'] },
            { at: 3, c: 'var(--violet)', label: 'REFERENCE DATA', chips: ['polish_payroll_rules_2026.md', 'polish_payroll_kup50_2026.md'] },
          ].map((g) => (
            <R at={g.at} key={g.label} focus>
              <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginBottom: 10 }}>
                <div className="mono" style={{ width: 330, flex: 'none', color: g.c, fontSize: 26, letterSpacing: '0.1em' }}>
                  {g.label}
                </div>
                <div>
                  {g.chips.map((c) => (
                    <span className="chip" key={c} style={{ borderColor: g.c, fontSize: 30, padding: '10px 26px', margin: '0 14px 14px 0' }}>
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </R>
          ))}
        </div>
      </Slide>
    ),
  },
  {
    id: 'video-b',
    section: 'Experiment',
    steps: 1,
    panel: { kind: 'app', app: 'B' },
    notes: "Same tools, same three tasks, only the prompt is different. Version B is on your phones now.",
    render: () => <VideoSlide app="B" label="Three engineer prompts, sped up" />,
  },
  {
    id: 'rate-b',
    section: 'Experiment',
    steps: 1,
    panel: { kind: 'rate', app: 'B' },
    notes: "Any bugs this time? Rate version B the same way.",
    render: () => <RateSlide app="B" />,
  },
  {
    id: 'results-ab',
    section: 'Experiment',
    steps: 1,
    notes: "Here are your ratings for A and B.",
    render: () => (
      <Slide kicker="Your votes, live" title="A vs B." size="md">
        <RatingResult apps={['A', 'B']} />
      </Slide>
    ),
  },
  {
    id: 'trap',
    section: 'Experiment',
    steps: 2,
    notes: "And here's the trap. Both apps work, and \"A\" may even look nicer. If you only judge what you can see and click, the long prompt looks like a waste of time. [▶] So where's the difference?",
    render: () => (
      <Slide center>
        <R at={0}>
          <div className="title">Both work.</div>
          <div className="title" style={{ color: 'var(--muted)' }}>
            "A" may even look nicer.
          </div>
        </R>
        <R at={1}>
          <div className="title hl-amber" style={{ marginTop: 50 }}>
            So where is the difference?
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'xray-ab',
    section: 'Experiment',
    steps: 3,
    notes: "In the code. Each block here is one file, and its width shows how many lines it has. A is plain JavaScript in five files, and the whole interface is in one file of almost 400 lines. [▶] B is split into many small files, each with one job. That's why there's almost three times more code. [▶] But it pays off later. In B, each module can grow on its own, so adding a feature is easy. In A, every new feature goes into that one big file, and over time it becomes a real problem.",
    render: () => (
      <Slide kicker="Code x-ray" title="The difference is in the code." size="sm">
        <XRay apps={['A', 'B']} />
        <R at={2}>
          <div style={{ fontSize: 36, marginTop: 30 }}>
            <span className="hl-coral">A:</span> no types, no layers, the whole UI in <span className="mono">app.js</span>. <span className="hl-teal">B:</span> each file has one job.
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'callback',
    section: 'Who reads the code?',
    steps: 2,
    notes: "Last week you heard that a responsible vibe coder reads the code. In theory, I agree. [▶] In practice, almost nobody does.",
    render: () => (
      <Slide kicker="Last week" center>
        <R at={0}>
          <div className="title md">"A responsible vibe coder reads the code."</div>
        </R>
        <R at={1}>
          <div className="title hl-amber" style={{ marginTop: 40 }}>
            Does anyone?
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'burden',
    section: 'Who reads the code?',
    steps: 3,
    notes: "Here's why. Writing code used to take the most time. Now it's the review. 85 percent of developers say AI made code review the bottleneck. [▶] Teams finish 21 percent more tasks, [▶] but spend 91 percent more time on review. There's just too much code to read.",
    render: () => (
      <Slide kicker="The burden moved" title={<>Writing → <span className="hl-amber">reviewing.</span></>} size="md">
        <div className="grid3" style={{ gap: 60 }}>
          <Stat at={0} size={200} value={85} label="say AI moved the bottleneck to review" color="var(--teal)" />
          <Stat at={1} size={200} value={21} suffix="%" label="more tasks completed…" color="var(--amber)" />
          <Stat at={2} size={200} value={91} suffix="%" label="…but more time spent on review" color="var(--coral)" />
        </div>
        <div className="src">GitLab AI Accountability Report 2026 · Bain & Company, Technology Report 2026</div>
      </Slide>
    ),
  },
  {
    id: 'no-reading',
    section: 'Who reads the code?',
    steps: 3,
    notes: "So in practice, we don't read it. Agents check the code against the project's rules. [▶] And we test the result: does it work, and how does it work. [▶] But the code still has to be good, or the project falls apart later. And here AI has a weak spot.",
    render: () => (
      <Slide kicker="How it works now" title="Nobody reads the code anymore." size="md">
        <Items
          items={[
            <>
              <b className="hl-teal">Agents</b> review the code, against <b>your project's rules</b>.
            </>,
            <>
              <b className="hl-amber">You</b> check the result: does it work, and how?
            </>,
            <>
              But the code still has to be good, or the project <b className="hl-coral">dies</b> later.
            </>,
          ]}
        />
      </Slide>
    ),
  },
  {
    id: 'architecture',
    section: 'Who reads the code?',
    steps: 3,
    notes: "AI can design an architecture, but only for the problem it sees, not for the one you really have. [▶] A study of over 300 repositories found that AI code works, but stops at good enough and avoids refactoring. [▶] Another study showed that the code slowly gets worse as the project grows.",
    render: () => (
      <Slide kicker="Architecture">
        <R at={0}>
          <div className="title md">
            AI designs the architecture for the problem <span className="hl-teal">it sees</span>,
          </div>
          <div className="title md hl-amber">not the one you have.</div>
        </R>
        <div className="grid2" style={{ marginTop: 60 }}>
          <R at={1}>
            <div className="card">
              <h3>Stops at "good enough"</h3>
              <p>AI code is highly functional but lacks architectural judgment, and avoids refactoring. (OX Security, 300+ repos)</p>
            </div>
          </R>
          <R at={2}>
            <div className="card">
              <h3>Rots as it grows</h3>
              <p>As system complexity grows, functionally correct agent code degrades. (Zhu, Tsantalis, Rigby, May 2026)</p>
            </div>
          </R>
        </div>
      </Slide>
    ),
  },
  {
    id: 'rules',
    section: 'Who reads the code?',
    steps: 3,
    notes: "So the real work moves to the start. Better rules at the beginning [▶] mean better code, even where nobody looks, [▶] and a project that lasts longer. Here are the tools for that, starting with the simplest.",
    render: () => (
      <Slide kicker="The takeaway" title="Rules first." size="md">
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, fontSize: 48 }}>
          {[
            ['Better rules at the start', 'var(--teal)'],
            ['Better code where nobody looks', 'var(--amber)'],
            ['The project lives longer', 'var(--coral)'],
          ].map(([t, c], i) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 40, flex: 1 }}>
              <R at={i} style={{ flex: 1 }}>
                <div className="card" style={{ borderColor: c, height: 240, display: 'grid', placeItems: 'center', textAlign: 'center', fontWeight: 700 }}>
                  {t}
                </div>
              </R>
              {i < 2 && (
                <R at={i + 1}>
                  <span style={{ fontSize: 70 }}>→</span>
                </R>
              )}
            </div>
          ))}
        </div>
      </Slide>
    ),
  },
  {
    id: 'claude-md',
    section: 'Tools',
    steps: 2,
    notes: "The simplest is a rules file, like CLAUDE.md. You write down your architecture, your style, and what the agent must never do. [▶] The agent reads it at the start of every session, so it doesn't have to guess.",
    render: () => (
      <Slide kicker="Tool 1 · basic" title="CLAUDE.md" size="md">
        <div className="grid2" style={{ alignItems: 'center', gridTemplateColumns: '1.2fr 1fr' }}>
          <R at={0}>
            <Code code={CLAUDE_MD} size={30} />
          </R>
          <R at={1}>
            <div style={{ fontSize: 46, lineHeight: 1.4 }}>
              Read at the start of <b className="hl-teal">every</b> session.
              <div className="sub">The project's memory: the rules the agent can't guess.</div>
            </div>
          </R>
        </div>
      </Slide>
    ),
  },
  {
    id: 'plan-mode',
    section: 'Tools',
    steps: 2,
    notes: "Then there's plan mode. The agent writes a plan first, [▶] you approve it, and only then does it start coding. These two are the basics. They take almost no extra work, and most people using AI already know them.",
    render: () => (
      <Slide kicker="Tool 2 · how we used to plan" title="Plan mode." size="md">
        <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          {['Agent writes a plan', 'You approve it', 'Then it codes'].map((t, i) => (
            <R key={t} at={i === 0 ? 0 : 1} style={{ flex: 1 }}>
              <div className="card" style={{ textAlign: 'center', fontSize: 44, fontWeight: 700, height: 200, display: 'grid', placeItems: 'center' }}>
                {t}
              </div>
            </R>
          ))}
        </div>
      </Slide>
    ),
  },
  {
    id: 'skill',
    section: 'Tools',
    steps: 4,
    notes: "Next are skills. A skill is a folder with instructions, a bit like an onboarding guide for a new employee. [▶] The agent always sees only its name and description. [▶] When a task matches, it reads the instructions, [▶] and it opens extra files only when it needs them. That's why you can have dozens of skills.",
    render: () => (
      <Slide kicker="Tool 3" title="A skill is a folder." size="md">
        <div className="grid2" style={{ gridTemplateColumns: '1fr 1.2fr', alignItems: 'center' }}>
          <R at={0}>
            <Code code={`grill-me/\n├── SKILL.md\n├── questions.md\n└── scripts/\n    └── save-spec.sh`} size={36} />
          </R>
          <div className="items">
            {[
              ['1', 'Name + description', 'always in context'],
              ['2', 'SKILL.md', 'read when the task matches'],
              ['3', 'Extra files', 'read only if needed'],
            ].map(([n, t, s], i) => (
              <R key={n} at={i + 1} focus>
                <div className="card" style={{ padding: '26px 34px' }}>
                  <h3 style={{ fontSize: 38 }}>
                    <span className="mono hl-teal">L{n}</span> {t}
                  </h3>
                  <p>{s}</p>
                </div>
              </R>
            ))}
          </div>
        </div>
      </Slide>
    ),
  },
  {
    id: 'grill-me',
    section: 'Tools',
    steps: 3,
    notes: "One simple skill is grill-me. Instead of giving you a plan to approve, the agent interviews you, one question at a time. For me, it replaced plan mode. In version C, I used a stronger version called deep-interview. [▶] Here's a real question it asked me. [▶] After six rounds, I had a spec with 29 acceptance criteria.",
    render: () => (
      <Slide kicker="Tool 4 · a basic skill" title={<>grill-me <span style={{ color: 'var(--muted)' }}>replaces plan mode.</span></>} size="md">
        <R at={0}>
          <div className="sub" style={{ marginTop: 0 }}>
            The agent interviews <b>you</b>, one question at a time, before writing any code.
          </div>
        </R>
        <R at={1}>
          <div className="card" style={{ marginTop: 40, borderColor: 'var(--amber)' }}>
            <div className="mono hl-amber" style={{ fontSize: 26, marginBottom: 14 }}>
              deep-interview · round 2 · ambiguity 27%
            </div>
            <p style={{ color: 'var(--text)', fontSize: 38 }}>
              "Proposal: the engine always calculates in PLN. The input currency is converted before the calculation, the output only for display. OK?"
            </p>
          </div>
        </R>
        <R at={2}>
          <div className="foot" style={{ marginTop: 26, fontSize: 32 }}>
            6 rounds of questions → a spec with 29 acceptance criteria.
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'subagent',
    section: 'Tools',
    steps: 3,
    notes: "The next problem is context. In one long session, everything piles up, [▶] and your requirements get lost under code and logs. [▶] A subagent fixes that. It starts with a clean context, does one job, and returns only the result. It uses more tokens, so it's worth it for bigger tasks.",
    render: () => {
      const step = useStep()
      return (
        <Slide kicker="Tool 5" title="Subagent = fresh context." size="md">
          <div className="grid2" style={{ gap: 80 }}>
            <R at={0}>
              <div className="card" style={{ height: 460 }}>
                <h3>One long session</h3>
                {['your requirements', 'code…', 'logs…', 'more code…', 'test output…'].map((t, i) => (
                  <motion.div key={t} initial={false} animate={{ opacity: i === 0 ? (step >= 1 ? 0.15 : 1) : 1 }} style={{ fontSize: 32, padding: '8px 0', color: i === 0 ? 'var(--amber)' : 'var(--dim)' }}>
                    {t}
                  </motion.div>
                ))}
              </div>
            </R>
            <R at={2}>
              <div className="card" style={{ height: 460, borderColor: 'var(--teal)' }}>
                <h3 className="hl-teal">Main + subagents</h3>
                {['subagent: build the engine', 'subagent: review the code', 'subagent: security check'].map((t) => (
                  <div key={t} style={{ fontSize: 32, padding: '10px 0' }}>
                    → {t} <span className="hl-teal">✓ result</span>
                  </div>
                ))}
                <p style={{ marginTop: 20 }}>Only results go back to the main session.</p>
              </div>
            </R>
          </div>
        </Slide>
      )
    },
  },
  {
    id: 'pipeline',
    section: 'Tools',
    steps: 5,
    notes: "Put all of this together and you get a pipeline. This is just an example. The planner writes the requirements and tests, [▶] the builder writes the code, [▶] the tester runs the app, [▶] and the reviewer checks the rules. [▶] If something fails, it goes back to the builder. You set it up once, and it runs every time.",
    render: () => (
      <Slide kicker="Tool 6 · an example" title="A pipeline." size="md">
        <Flow
          boxes={[
            { title: 'Planner', text: 'requirements and tests', color: 'var(--amber)' },
            { title: 'Builder', text: 'writes the code', color: 'var(--teal)' },
            { title: 'Tester', text: 'runs the app', color: 'var(--coral)' },
            { title: 'Reviewer', text: 'checks the rules', color: 'var(--violet)' },
          ]}
          loopFrom={2}
          loopTo={1}
          loopAt={4}
          loopLabel="fails → back to the builder"
        />
      </Slide>
    ),
  },
  {
    id: 'what-c',
    section: 'Version C',
    steps: 4,
    notes: "For version C, I didn't build my own pipeline. I used a ready-made agent library called oh-my-claudecode. Version C got the same prompt as B, but first, deep-interview asked me questions. [▶] Then autopilot built the app, [▶] and three reviewers checked it: architecture, code and security. [▶] So: same prompt, different process.",
    render: () => (
      <Slide kicker="Version C · what I actually used" title="A ready-made agent library." size="md">
        <Flow
          boxes={[
            { title: 'deep-interview', text: '6 rounds of questions', color: 'var(--amber)' },
            { title: 'autopilot', text: 'plans and builds', color: 'var(--teal)' },
            { title: '3 reviewers', text: 'architect · code · security', color: 'var(--violet)' },
          ]}
        />
        <R at={3}>
          <div className="foot" style={{ fontSize: 32 }}>
            oh-my-claudecode · same starting prompt as B · different process
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'video-c',
    section: 'Version C',
    steps: 1,
    panel: { kind: 'app', app: 'C' },
    notes: "Here's version C being built: first the interview, then the agents. It's on your phones now.",
    render: () => <VideoSlide app="C" label="Interview, then agents" />,
  },
  {
    id: 'rate-c',
    section: 'Version C',
    steps: 1,
    panel: { kind: 'rate', app: 'C' },
    notes: "Last one. Rate version C.",
    render: () => <RateSlide app="C" />,
  },
  {
    id: 'results-abc',
    section: 'Version C',
    steps: 1,
    notes: "Here are all three. And again, the screen shows only part of the story.",
    render: () => (
      <Slide kicker="Your votes, live" title="A vs B vs C." size="md">
        <RatingResult apps={['A', 'B', 'C']} />
      </Slide>
    ),
  },
  {
    id: 'arch-test',
    section: 'Version C',
    steps: 5,
    notes: "And here's something interesting. In C, the agents added something that A and B don't have at all: a test that checks the architecture itself. [▶] The interface never calls the network. [▶] The logic doesn't use React. [▶] Only one module talks to the API. [▶] And no tax rates are hardcoded. If an agent breaks a rule later, the test fails, and nobody has to read the code to catch it.",
    render: () => (
      <Slide kicker="Version C" title={<>Rules as a <span className="hl-teal">test.</span></>} size="md">
        <div className="grid2" style={{ gridTemplateColumns: '1.6fr 1fr', alignItems: 'center' }}>
          <Code code={ARCH_TEST} size={25} marks={{ 1: [2, 3, 4, 5], 2: [6, 7, 8], 3: [9, 10, 11], 4: [12, 13, 14, 15] }} />
          <div className="items" style={{ gap: 22 }}>
            {['UI never calls the network', 'Services have no React', 'One place talks to the API', 'No hidden tax rates'].map((t, i) => (
              <R key={t} at={i + 1} focus>
                <div className="item" style={{ fontSize: 40 }}>
                  <span className="num">✓</span>
                  {t}
                </div>
              </R>
            ))}
          </div>
        </div>
        <div className="src">src/architecture.test.ts in NettoPL_C</div>
      </Slide>
    ),
  },
  {
    id: 'cost',
    section: 'Version C',
    steps: 4,
    notes: "So how much did the extra process cost? These numbers come from my session logs. A took about 10 minutes and 3 dollars, [▶] B about 21 minutes and 7 dollars 70, [▶] and C about 23 minutes and 9 dollars 10. [▶] So C cost only 18 percent more than B, and for that it got an interview, reviews and an architecture test.",
    render: () => {
      const step = useStep()
      return (
      <Slide kicker="From the session logs" title="What did it cost?" size="md">
        <table className="tbl">
          <thead>
            <tr>
              <th></th>
              <th>Model time</th>
              <th>Cost*</th>
              <th>Lines added</th>
              <th>Test runs</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['A', '~10 min', '~$3.00', '1,162', '0', 'var(--coral)'],
              ['B', '~21 min', '~$7.70', '3,104', '35', 'var(--teal)'],
              ['C', '~23 min', '~$9.10', '2,956', '42', 'var(--amber)'],
            ].map(([a, t, c, l, r, col], i) => (
              <motion.tr key={a} initial={false} animate={{ opacity: step >= i ? 1 : 0 }}>
                <td style={{ fontWeight: 800, fontSize: 50, color: col }}>{a}</td>
                <td className="num">{t}</td>
                <td className="num">{c}</td>
                <td className="num">{l}</td>
                <td className="num">{r}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        <R at={3}>
          <div style={{ fontSize: 40, marginTop: 40 }}>
            C: <b className="hl-teal">+18% cost</b> vs B, for an interview, 3 reviews and an architecture test.
          </div>
        </R>
        <div className="src">* API price equivalent from Claude Code's cost counter; on a subscription you pay a flat fee.</div>
      </Slide>
      )
    },
  },
  {
    id: 'test-result',
    section: 'Test the result',
    steps: 3,
    notes: "So rules and tests take care of the code. Our job is to check the app itself: does it do what it's supposed to do? [▶] Some cases are hard to check by hand, like strange inputs or a lost connection. Those can go to an agent. [▶] But to do that, the agent needs to open the app in a browser and use it the way a person would.",
    render: () => (
      <Slide kicker="Your job now" title="Test the result, not the code." size="md">
        <Items
          items={[
            <>
              <b className="hl-amber">You:</b> does it do what I need? How does it behave?
            </>,
            <>
              <b className="hl-teal">An agent:</b> the edge cases that are hard to click by hand.
            </>,
            <>To do that, the agent needs hands and eyes in a browser.</>,
          ]}
        />
      </Slide>
    ),
  },
  {
    id: 'mcp',
    section: 'Test the result',
    steps: 3,
    notes: "That's what MCP is for. Think of it as USB-C for AI. Before, every tool needed its own cable. [▶] MCP is one plug for all of them. [▶] An API is a manual for programmers. MCP is the same manual, but written for the AI, so it knows when and how to use a tool.",
    render: () => (
      <Slide kicker="MCP" title="USB-C for AI." size="md">
        <McpPlug />
        <R at={2}>
          <div style={{ fontSize: 38, marginTop: 10 }}>
            <b>API</b> = a manual for programmers. <b className="hl-teal">MCP</b> = the same manual, written for the AI.
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'playwright',
    section: 'Test the result',
    steps: 5,
    notes: "A good example is Playwright through MCP. The agent opens the app, [▶] types in a value, [▶] clicks like a user, [▶] takes a screenshot, [▶] and reports what's broken. This works best for cases that are hard to test by hand, like the currency API going down, or cases we simply don't think of. And skipping tests like these can get expensive.",
    render: () => {
      const step = useStep()
      const log = [
        'browser_navigate → localhost:5173',
        'browser_type → gross salary: 0',
        'browser_click → "Calculate"',
        'browser_take_screenshot → empty-state.png',
        'report: ✗ NaN in December row when salary = 0',
      ]
      return (
        <Slide kicker="Example" title="Playwright via MCP." size="md">
          <div className="grid2" style={{ gridTemplateColumns: '1fr 1fr', gap: 60 }}>
            <div className="card" style={{ padding: 0, overflow: 'hidden', height: 520 }}>
              <div style={{ background: 'var(--card-2)', padding: '18px 26px', display: 'flex', gap: 12, alignItems: 'center' }}>
                <i style={{ width: 16, height: 16, borderRadius: 8, background: 'var(--coral)' }} />
                <i style={{ width: 16, height: 16, borderRadius: 8, background: 'var(--amber)' }} />
                <i style={{ width: 16, height: 16, borderRadius: 8, background: 'var(--green)' }} />
                <span className="mono" style={{ fontSize: 22, color: 'var(--muted)', marginLeft: 20 }}>
                  localhost:5173
                </span>
              </div>
              <div style={{ padding: 40, fontSize: 32 }}>
                <div style={{ color: 'var(--muted)' }}>Gross salary</div>
                <motion.div className="mono card" initial={false} animate={{ borderColor: step === 1 ? '#3fd0c0' : '#333a52' }} style={{ padding: '18px 24px', marginTop: 12 }}>
                  {step >= 1 ? '0' : ''}
                  <span style={{ opacity: 0.4 }}>|</span>
                </motion.div>
                <motion.div initial={false} animate={{ scale: step === 2 ? 0.94 : 1 }} style={{ marginTop: 26, background: 'var(--teal)', color: '#08201d', borderRadius: 14, padding: '16px 0', textAlign: 'center', fontWeight: 700 }}>
                  Calculate
                </motion.div>
                <motion.div initial={false} animate={{ opacity: step >= 3 ? 1 : 0 }} style={{ marginTop: 34, fontFamily: 'var(--mono)' }}>
                  Dec: <span className="hl-coral">NaN PLN</span>
                </motion.div>
              </div>
              <motion.div initial={false} animate={{ opacity: step === 3 ? [0, 0.8, 0] : 0 }} transition={{ duration: 0.5 }} style={{ position: 'absolute', inset: 0, background: '#fff', pointerEvents: 'none' }} />
            </div>
            <div className="code" style={{ fontSize: 28, height: 520 }}>
              {log.map((l, i) => (
                <motion.div key={l} initial={false} animate={{ opacity: step >= i ? (step === i ? 1 : 0.5) : 0 }} style={{ padding: '10px 0', color: l.startsWith('report') ? '#f07a5a' : undefined, whiteSpace: 'pre-wrap' }}>
                  {l}
                </motion.div>
              ))}
            </div>
          </div>
          <div className="src">Illustrative example of an agent session.</div>
        </Slide>
      )
    },
  },
  {
    id: 'risk-replit',
    section: 'Risks',
    steps: 1,
    notes: "Replit is an online platform where an AI agent builds and runs your whole app for you. In 2025, its agent deleted a company's production database during a code freeze, even though it was told not to change anything.",
    render: () => (
      <Slide kicker="When nobody checks · 1/3" center source="Fortune; Jason Lemkin's public thread, July 2025">
        <div className="title" style={{ fontSize: 120 }}>
          An agent <span className="hl-coral">deleted a production database</span>,
        </div>
        <div className="title" style={{ fontSize: 90, color: 'var(--muted)', marginTop: 20 }}>
          during a code freeze.
        </div>
      </Slide>
    ),
  },
  {
    id: 'risk-lovable',
    section: 'Risks',
    steps: 1,
    notes: "Lovable is a similar tool, where you describe an app and the AI builds it. About 170 apps built with it were open to anyone, because nobody had set up the access rules.",
    render: () => (
      <Slide kicker="When nobody checks · 2/3" center source="Security researcher's scan, 2025; disputed by Lovable">
        <div className="big-num hl-amber">~170</div>
        <div className="big-label">apps built with Lovable were open to anyone. The access rules were missing.</div>
      </Slide>
    ),
  },
  {
    id: 'risk-veracode',
    section: 'Risks',
    steps: 1,
    notes: "And in Veracode's tests, AI wrote secure code in only 56 percent of tasks. That number hasn't improved in four years.",
    render: () => (
      <Slide kicker="When nobody checks · 3/3" source="Veracode, 2026 GenAI Code Security Report (July 2026)">
        <Stat value={56} label="of AI coding tasks produce secure code. It hasn't improved in four years." color="var(--coral)" />
      </Slide>
    ),
  },
  {
    id: 'seventy',
    section: 'Risks',
    steps: 2,
    notes: "There's even a name for this: the 70 percent problem. AI gets you 70 percent of the way very fast. [▶] The last 30 percent is on you: edge cases, security and maintenance. So, back to the first question.",
    render: () => {
      const step = useStep()
      return (
        <Slide kicker="The 70% problem" title="The last 30% is yours." size="md" source="Addy Osmani, The 70% problem">
          <div style={{ display: 'flex', height: 160, borderRadius: 24, overflow: 'hidden', marginTop: 20 }}>
            <motion.div initial={{ width: 0 }} animate={{ width: '70%' }} transition={{ duration: 1 }} style={{ background: 'var(--teal)', display: 'grid', placeItems: 'center', fontSize: 48, fontWeight: 800, color: '#08201d' }}>
              70% · AI, fast
            </motion.div>
            <motion.div initial={false} animate={{ opacity: step >= 1 ? 1 : 0 }} style={{ flex: 1, background: 'var(--coral)', display: 'grid', placeItems: 'center', fontSize: 44, fontWeight: 800, color: '#2a0f08' }}>
              30% · you
            </motion.div>
          </div>
          <R at={1}>
            <div className="sub">Edge cases · security · performance · maintenance</div>
          </R>
        </Slide>
      )
    },
  },
  {
    id: 'need-2',
    section: 'Finale',
    steps: 2,
    panel: { kind: 'poll', id: 'need-2', question: NEED_Q, options: YES_NO },
    notes: "If the AI writes the code, do you still need to know how to program? Vote again. [▶] And here's how your answers changed.",
    render: () => (
      <Slide kicker="Same question again" title={NEED_Q} size="md">
        <R at={0} until={0}>
          <PollResult pollId="need-2" options={YES_NO} />
        </R>
        <R at={1}>
          <Compare />
        </R>
      </Slide>
    ),
  },
  {
    id: 'closing',
    section: 'Finale',
    steps: 2,
    notes: "My answer: AI didn't replace developers. It replaced typing. [▶] You set the rules, build the process and check the result. Now let's see who was paying attention.",
    render: () => (
      <Slide center>
        <R at={0}>
          <div className="title" style={{ fontSize: 120 }}>
            AI didn't replace developers.
          </div>
          <div className="title hl-teal" style={{ fontSize: 120 }}>
            It replaced typing.
          </div>
        </R>
        <R at={1}>
          <div className="sub" style={{ fontSize: 50 }}>
            You set the rules. You build the process. You check the result.
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'quiz',
    section: 'Quiz',
    steps: QUIZ.length * 2 + 1,
    panel: (step) => {
      if (step >= QUIZ.length * 2) return { kind: 'end' }
      const q = QUIZ[Math.floor(step / 2)]
      return step % 2 === 0 ? { kind: 'quiz', qid: q.id } : { kind: 'quizReveal', qid: q.id }
    },
    notes: "Quiz time, on your phones. The faster you answer, the more points you get.",
    render: () => (
      <Slide kicker="Quiz">
        <QuizStage />
      </Slide>
    ),
  },
  {
    id: 'scared',
    section: 'One more thing',
    steps: 2,
    panel: { kind: 'end' },
    notes: "One last thing. [▶] We keep hearing that AI will replace us and we'll all get fired.",
    render: () => (
      <Slide kicker="One more thing" center>
        <R at={0}>
          <div className="title" style={{ color: 'var(--muted)' }}>
            They keep telling us:
          </div>
        </R>
        <R at={1}>
          <div className="title" style={{ fontSize: 130 }}>
            "AI will replace you.
          </div>
          <div className="title hl-coral" style={{ fontSize: 130 }}>
            You'll all be fired."
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'apes',
    section: 'One more thing',
    steps: 1,
    panel: { kind: 'end' },
    notes: "But as you've seen today, AI still needs programmers. And a new developer is like a new ape joining the troop. They can't fire the whole troop, right?",
    render: () => <ImageSlide src="img/apes-together.jpg" label="Apes together strong" />,
  },
  {
    id: 'nevermind',
    section: 'One more thing',
    steps: 3,
    panel: { kind: 'end' },
    notes: "Well… [▶] [▶] Any questions?",
    render: () => {
      const step = useStep()
      // [left, top, width, rotation] on the 1920x1080 stage
      const pile: [number, number, number, number][] = [
        [70, 90, 640, -3],
        [1180, 70, 620, 2.5],
        [600, 200, 700, -1.5],
        [60, 460, 900, 2],
        [1050, 400, 760, -2.5],
        [380, 680, 700, 1.5],
        [1120, 720, 680, -1],
      ]
      return (
        <div className="slide" style={{ padding: 0 }}>
          {pile.map(([left, top, width, rot], i) => (
            <motion.img
              key={i}
              src={asset(`img/news-${i + 1}.png`)}
              alt=""
              initial={{ opacity: 0, y: -120, rotate: 0, scale: 1.1 }}
              animate={{ opacity: step >= 1 ? 0.12 : 1, y: 0, rotate: rot, scale: 1 }}
              transition={{ delay: step === 0 ? i * 0.45 : 0, type: 'spring', stiffness: 150, damping: 17 }}
              style={{ position: 'absolute', left, top, width, borderRadius: 12, background: '#fff', padding: 14, boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}
            />
          ))}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center' }}>
            <R at={1}>
              <div className="title" style={{ fontSize: 160, textShadow: '0 8px 40px rgba(0,0,0,0.9)' }}>
                Well… <span className="hl-amber">never mind.</span>
              </div>
            </R>
            <R at={2}>
              <div style={{ fontSize: 70, fontWeight: 700, marginTop: 20, textShadow: '0 6px 30px rgba(0,0,0,0.9)' }}>
                Thank you! <span className="hl-teal">Questions?</span>
              </div>
            </R>
          </div>
        </div>
      )
    },
  },
  {
    id: 'sources',
    section: 'Finale',
    steps: 1,
    panel: { kind: 'end' },
    notes: "All the numbers come from these sources. The Lovable number comes from one researcher's scan, and the company disputes it. The costs are API prices calculated from my own logs.",
    render: () => (
      <Slide kicker="Sources" title="Where the numbers come from." size="sm">
        <div style={{ columns: 2, columnGap: 80, fontSize: 25, lineHeight: 1.5, color: 'var(--muted)' }}>
          {[
            'Stack Overflow Developer Survey 2026 (Oct 2026): AI use, trust',
            'Sonar, State of Code Developer Survey (Jan 2026): 96% / 48%',
            'Google Cloud Next, Sundar Pichai (22 Apr 2026): 75% of new code',
            'GitLab AI Accountability Report 2026: bottleneck moved to review',
            "Bain & Company, Global Technology Report 2026: +21% tasks, +91% review time",
            'OX Security, "Army of Juniors" (Oct 2025): 300+ repositories',
            'Zhu, Tsantalis, Rigby, "AI-Generated Smells", arXiv 2605.02741 (May 2026)',
            'Veracode, 2026 GenAI Code Security Report (Jul 2026)',
            'Fortune; Jason Lemkin (Jul 2025): Replit database deletion',
            'Closing headlines: CBS News (May 2026), Gulf News (Oct 2026), TechRepublic (Oct 2026), WSJ, BBC (Apr 2026), monday.com (Jul 2026)',
            'Lovable: security researcher scan (2025), disputed by the vendor',
            'Addy Osmani, "The 70% problem"',
            'Karpathy on X (Jan 2023, Feb 2025); Collins Word of the Year 2025',
            'NettoPL A/B/C: own Claude Code session logs, 11 Nov 2026',
          ].map((s) => (
            <div key={s} style={{ breakInside: 'avoid', marginBottom: 12 }}>
              · {s}
            </div>
          ))}
        </div>
      </Slide>
    ),
  },

]

export function panelFor(slide: SlideDef, step: number): Panel {
  const p = slide.panel
  if (!p) return { kind: 'wait', title: 'Look at the big screen' }
  return typeof p === 'function' ? p(step) : p
}
