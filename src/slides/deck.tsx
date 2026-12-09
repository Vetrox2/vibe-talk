import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { PUBLIC_URL } from '../config'
import type { AppId, Panel } from '../lib/types'
import { QUIZ } from '../quiz'
import { CountUp, Code, QR, R, Slide, useLive, useStep } from './ui'
import { Flow, JoinCounter, Ladder, McpPlug, PollResult, QuizStage, RatingResult, VotesIn, XRay } from './visuals'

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

/** A photo from public/img. Shows a dashed placeholder until the file is added. */
function Photo({ src, alt, w, h }: { src: string; alt: string; w: number; h: number }) {
  const [missing, setMissing] = useState(false)
  if (missing)
    return (
      <div style={{ width: w, height: h, border: '4px dashed var(--line)', borderRadius: 28, display: 'grid', placeItems: 'center', color: 'var(--dim)', fontSize: 28, textAlign: 'center', padding: 30 }}>
        {alt}
        <br />
        <span className="mono" style={{ fontSize: 22 }}>public/{src}</span>
      </div>
    )
  return <img src={src} alt={alt} onError={() => setMissing(true)} style={{ width: w, height: h, objectFit: 'cover', borderRadius: 28, border: '4px solid var(--line)' }} />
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
        src={`video/${app}.mp4`}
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
    steps: 2,
    panel: wait('You are in! Look at the big screen.'),
    notes:
      "Hey, what's up everyone! Vibe coding master here. While I talk, take out your phones and scan this code. You only scan it once. Pick a nickname, you'll need it for the quiz at the end. From now on, everything will just appear on your phone.",
    render: () => (
      <div className="slide" style={{ flexDirection: 'row', alignItems: 'center', gap: 110 }}>
        <div style={{ flex: 1 }}>
          <R at={0}>
            <div className="title" style={{ fontSize: 190 }}>
              Hey, <span className="hl-amber">what's up!</span>
            </div>
          </R>
          <R at={1}>
            <div className="title" style={{ fontSize: 96, marginTop: 30 }}>
              Vibe coding <span className="hl-teal">master</span> here.
            </div>
          </R>
          <div style={{ marginTop: 60 }}>
            <JoinCounter />
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <QR text={PUBLIC_URL} size={420} />
          <div style={{ fontSize: 30, color: 'var(--muted)', marginTop: 18 }}>📱 scan me now</div>
        </div>
      </div>
    ),
  },
  {
    id: 'shirt',
    section: 'Hello',
    steps: 1,
    panel: wait('You are in! Look at the big screen.'),
    notes: "And yes, that's official. Last week I won this shirt. Vibe coding master. So today you are listening to a certified expert.",
    render: () => (
      <div className="slide" style={{ flexDirection: 'row', alignItems: 'center', gap: 90 }}>
        <div style={{ flex: 1 }}>
          <div className="kicker">Certified. Literally.</div>
          <div className="title" style={{ fontSize: 120 }}>
            Official <span className="hl-amber">vibe coding master</span>.
          </div>
          <div className="sub">Since last week.</div>
        </div>
        <Photo src="img/me-shirt.jpg" alt="Me in the vibe coding master shirt" w={640} h={820} />
        <div style={{ position: 'absolute', right: 60, bottom: 60, textAlign: 'center' }}>
          <QR text={PUBLIC_URL} size={150} />
        </div>
      </div>
    ),
  },
  {
    id: 'topic',
    section: 'Hello',
    steps: 2,
    notes: "So what am I going to talk about today? Of course, about nothing else than vibe coding.",
    render: () => (
      <Slide center>
        <R at={0}>
          <div className="title" style={{ color: 'var(--muted)' }}>
            Today's topic:
          </div>
        </R>
        <R at={1}>
          <div className="title" style={{ fontSize: 180 }}>
            vibe coding<span className="hl-amber">.</span>
          </div>
          <div className="sub" style={{ fontSize: 46 }}>
            Obviously.
          </div>
        </R>
      </Slide>
    ),
  },
  {
    id: 'last-week',
    section: 'Recap',
    steps: 2,
    notes: 'Last week we learned the basics. They were presented by my predecessor here. Thank you for that. So let me remind you very quickly what we heard.',
    render: () => (
      <div className="slide" style={{ flexDirection: 'row', alignItems: 'center', gap: 90 }}>
        <div style={{ flex: 1 }}>
          <div className="kicker">Last week</div>
          <div className="title">The basics.</div>
          <R at={1}>
            <div className="sub">Presented by my predecessor. Quick recap:</div>
          </R>
        </div>
        <R at={0}>
          <Photo src="img/last-week.png" alt="Last week's presenter" w={760} h={560} />
        </R>
      </div>
    ),
  },
  {
    id: 'recap-karpathy',
    section: 'Recap',
    steps: 3,
    notes:
      'A quick recap of last week. In January 2023 Andrej Karpathy wrote that English is the hottest new programming language. In February 2025 he gave the thing a name: vibe coding. You give in to the vibes and accept what the AI writes. In November 2025 Collins Dictionary made it the word of the year.',
    render: () => (
      <Slide kicker="Last week, in 20 seconds" title="Vibe coding.">
        <div className="grid3">
          {[
            ['Jan 2023', '"English is the hottest new programming language."', 'var(--teal)'],
            ['Feb 2025', 'Karpathy names it: vibe coding.', 'var(--amber)'],
            ['Nov 2025', 'Collins: word of the year.', 'var(--coral)'],
          ].map(([d, t, c], i) => (
            <R at={i} key={d} focus>
              <div className="card" style={{ borderColor: c as string, height: 300 }}>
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
    notes:
      'And how we got here. First autocomplete, which finished your line. Then chat, where you copied answers into your code. Now agents, which edit files, run commands and tests until it works. In April 2026 Google said 75% of its new code is AI-generated. And look at the end of that sentence: approved by engineers. Keep that in mind.',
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
    steps: 3,
    notes:
      "And today we go further. We'll learn how to vibe code in a way that doesn't end with a mini project nobody wants to use. Except us. And maybe one friend we force to try it. Instead, we want software that can be used in a business and make money. Whether you are a freelancer, or work in a company. As a slave.",
    render: () => (
      <Slide kicker="Today we go further" title="From toy projects to real money." size="md">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 1fr', alignItems: 'center', gap: 20 }}>
          <R at={0}>
            <div className="card" style={{ borderColor: 'var(--dim)', height: 380 }}>
              <h3 style={{ color: 'var(--muted)' }}>A mini project</h3>
              <p>Users:</p>
              <div style={{ fontSize: 44, marginTop: 20, lineHeight: 1.5 }}>
                🙋 you
                <br />
                <R at={1}>
                  <span>
                    😐 one friend <span style={{ color: 'var(--muted)', fontSize: 34 }}>(forced)</span>
                  </span>
                </R>
              </div>
            </div>
          </R>
          <R at={2}>
            <div style={{ fontSize: 90, textAlign: 'center' }}>→</div>
          </R>
          <R at={2}>
            <div className="card" style={{ borderColor: 'var(--teal)', height: 380 }}>
              <h3 className="hl-teal">Software for business</h3>
              <p>that makes money:</p>
              <div style={{ fontSize: 44, marginTop: 20, lineHeight: 1.5 }}>
                💼 as a freelancer
                <br />
                🏢 in a company <span style={{ color: 'var(--muted)', fontSize: 34 }}>(as a slave)</span>
              </div>
            </div>
          </R>
        </div>
      </Slide>
    ),
  },
  {
    id: 'hook',
    section: 'Recap',
    steps: 2,
    notes:
      'Last week you heard about vibe coding. Today I want to go one level up. Not one prompt and good vibes, but a process around the AI. I call it vibe engineering.',
    render: () => (
      <Slide center>
        <R at={0}>
          <div className="title" style={{ color: 'var(--dim)' }}>
            Last week: vibe coding.
          </div>
        </R>
        <R at={1}>
          <div className="title" style={{ fontSize: 140, marginTop: 30 }}>
            Today: <span className="hl-teal">vibe engineering.</span>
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
    notes:
      'One quick question first. Do you still write all of your code by hand, without any AI? Answer on your phone. ... Let\'s look. In a big developer survey from 2026, 83% of people said they use AI tools. So if most of you answered "no", you are in good company.',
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
    notes:
      "Let me start with a confession. I have not written code by hand for about ten months. Everything I build, I build by talking to an AI. That makes me the right person to ask an uncomfortable question: if the AI writes the code, what exactly is our job?",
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
    notes: "Time to take a side. If the AI writes the code, do you still need to know programming? Vote on your phone. Remember your answer, we'll come back to it at the end.",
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
    notes: 'So what do developers think? Adoption is not the problem. In the Stack Overflow survey from October 2026, 83% of developers said they use AI tools.',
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
    notes: 'The problem is trust. 48% trust the output, but only when it is easy to check. And when it comes to important decisions, only 6.6% trust it.',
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
    notes: "And here is the strange part. In another survey, 96% of developers said they don't fully trust AI code. But only 48% always check it before they commit. Nobody trusts it, and half of us ship it anyway.",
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
    notes: "So let's stop talking and test it ourselves.",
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
    notes:
      "Here is the experiment. I built the same app three times with the same AI, just in different ways. The app is a gross-to-net salary calculator for Poland, called NettoPL. Each version got three prompts, one after another. First the base calculator. Then the 50% author's costs, KUP50. And then currency conversion with the public NBP API.",
    render: () => (
      <Slide kicker="The experiment" title={<>Same app. Same AI. <span className="hl-teal">3 ways.</span></>} size="md">
        <div className="grid3">
          {[
            ['1', 'Gross → net calculator', 'with the young-person relief and higher work costs'],
            ['2', 'KUP50', "50% author's costs"],
            ['3', 'Currency', 'live rates from the NBP API'],
          ].map(([n, t, s], i) => (
            <R at={i + 1} key={n} focus>
              <div className="card" style={{ height: 280 }}>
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
    notes:
      "This is version A, the vibe prompt. Just read it. It says what the app should do, and gives it a name. There is no stack and no rules. The only technical line is at the bottom: frontend only. Then two short follow-up prompts in the same style.",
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
    notes:
      "Now let's watch version A being built. This is VS Code with Claude Code, sped up. Three prompts, one after another. And version A is already on your phones. Test it and try to break it. What did you find?",
    render: () => <VideoSlide app="A" label="Three vibe prompts, sped up" />,
  },
  {
    id: 'rate-a',
    section: 'Experiment',
    steps: 1,
    panel: { kind: 'rate', app: 'A' },
    notes: "Time's up. Did anyone find a bug? Now rate version A on your phone: look, function and ease of use. 30 seconds.",
    render: () => <RateSlide app="A" />,
  },
  {
    id: 'prompt-b',
    section: 'Experiment',
    steps: 4,
    notes:
      'Now version B. Also one prompt per step, but written the way an engineer would write it. First the stack: React, shadcn/ui and Animate UI. Then the architecture: dumb components, UI separated from services, pure calculation functions, and rates in one config module. Then the rules to check the result: acceptance criteria. And at the end, the tax rules from my own report as reference data.',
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
    notes: "Here is version B being built. Same tools, same three steps, sped up more. Same app, same AI, just a different prompt. Version B is now on your phones. Test it the same way. What did you find?",
    render: () => <VideoSlide app="B" label="Three engineer prompts, sped up" />,
  },
  {
    id: 'rate-b',
    section: 'Experiment',
    steps: 1,
    panel: { kind: 'rate', app: 'B' },
    notes: "Time's up again. Any bugs this time? Now rate version B. Look, function, ease of use. 30 seconds.",
    render: () => <RateSlide app="B" />,
  },
  {
    id: 'results-ab',
    section: 'Experiment',
    steps: 1,
    notes: 'Here are your results for A and B. Look at the biggest gap. What do you see?',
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
    notes:
      "Here is what I saw. Both apps worked, and neither had visible bugs. A may even look a bit nicer. That's the trap. If I only judged by what you see, I would say a detailed prompt is a waste of time. But a survey only measures the surface. So where is the difference?",
    render: () => (
      <Slide center>
        <R at={0}>
          <div className="title">Both work.</div>
          <div className="title" style={{ color: 'var(--muted)' }}>
            A may even look nicer.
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
    notes:
      "The difference is in the code. Every block here is one file, and the width is the number of lines. Version A is plain JavaScript: five files, no types, and the whole user interface, state and formatting sit in one file of almost 400 lines. To be fair, A even kept the tax rates in one place. Version B is split into layers: interface, logic, state and tests, and each file has one job. Nobody sees this on day one. It shows up with every next change. In A, every new feature lands in that one big file.",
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
    notes:
      'Last week you heard that a responsible vibe coder reads the code and checks the tests. I agree with the goal. But from my work, the reality looks different.',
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
    notes:
      "Writing code used to be the longest part of the job. Now the AI writes it in minutes, and the hard part has moved to review. In GitLab's 2026 report, 85% agree that AI moved the bottleneck from writing code to reviewing it. Bain found that teams finish about 21% more tasks, but spend 91% more time on review. There is simply too much code to read.",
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
    notes:
      "So in practice, we don't read the code anymore. Agents review the code, against rules that we define for the project. And we spend our time on the result: does it work, and how does it work. But the code still has to be good. If it isn't, you can't build on it, and sooner or later the project falls apart.",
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
    notes:
      "Can't the AI just design a good architecture by itself? It can design one. But for the problem it sees, not the one you have. Your project may be much bigger than the prompt says, and nobody told the agent. A study of 300 repositories found that AI-generated code works, but lacks architectural judgment: it stops at good enough and avoids refactoring. And a study from May 2026 showed that as the system grows, working AI code slowly rots.",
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
    notes:
      'So the work moves to the start. The better the rules you set at the beginning, for architecture and for code style, the better the project is in the places nobody looks at. And the longer it survives. The rest of this talk is about the tools to do exactly that.',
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
    notes:
      'The first and simplest tool is a rules file, like CLAUDE.md. The agent reads it at the start of every session. It is the project\'s memory: the architecture, the style, and what it must never do. This is where your assumptions about the project go, the ones the agent cannot guess.',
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
    notes: 'The next step was plan mode. The agent first writes a plan and only reads files. You approve the plan, and only then it writes code. That was the standard way to work for a long time.',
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
    notes:
      'Then came skills. A skill is just a folder with an instruction file and optional scripts. Think of it as an onboarding guide for a new hire. The clever part is how it loads. At first the agent only knows its name and description. If the task matches, it reads the instructions. And only if needed, the extra files. That is why you can have dozens of skills without overloading the agent.',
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
    notes:
      "And one of the most basic skills is grill-me. Instead of the agent writing a plan for you to approve, it interviews you, one question at a time, until the plan is clear. In my opinion it replaces plan mode. In version C I used a stronger version of the same idea, called deep-interview. Here is a real question it asked me.",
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
    notes:
      "Why split the work at all? On the left is the problem. One agent reads and writes everything into one context, and your requirements slowly fade under all the code and logs. On the right is the fix: a subagent. It starts with a fresh context, does one job, and only the result goes back. It's not free. Every subagent uses its own tokens, so you use them for big jobs that can be separated.",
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
    notes:
      "Put it together and you get a pipeline. This is an example of what one can look like. The planner turns the prompt into requirements and tests. The builder writes the code. The tester runs the app and reports what failed. The reviewer checks the code against the project's rules. And when something fails, it goes back to the builder, until everything passes. You write a process like this once, and it runs every time.",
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
    notes:
      "For version C I did not build my own pipeline. I used a ready-made library of agents called oh-my-claudecode. It started with the same engineer prompt as B. First deep-interview asked me questions until the spec was clear. Then autopilot built the app. And at the end, three reviewers checked it: an architect, a code reviewer and a security reviewer. Same prompt, different process.",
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
    notes:
      "Here's version C being built. The interview is at the start, and then the agents take over, sped up. Version C is now on your phones. Test it and tell me what you find.",
    render: () => <VideoSlide app="C" label="Interview, then agents" />,
  },
  {
    id: 'rate-c',
    section: 'Version C',
    steps: 1,
    panel: { kind: 'rate', app: 'C' },
    notes: "Time's up for the last one. Rate version C: look, function, ease of use. 30 seconds, like before.",
    render: () => <RateSlide app="C" />,
  },
  {
    id: 'results-abc',
    section: 'Version C',
    steps: 1,
    notes: "Now we have all three. Which gap surprised you more: from A to B, or from B to C? If the numbers are close again, it's the same message. The survey shows what users see. The difference sits in the code.",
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
    notes:
      "And here is my favourite thing from version C. Nobody asked for it, but the agents wrote the architecture rules down as a test. Components never call fetch. Services contain no React. Only the NBP client talks to the network. And no tax rates are hidden in the calculation code. If any agent breaks a rule later, this test fails. Nobody has to read the code. The rules check it.",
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
    notes:
      "And what did the extra process cost? These numbers come from the session logs. Time is the time the model was actually working. Cost is the API price equivalent, I pay a flat subscription. A took about 10 minutes and 3 dollars. B took about 21 minutes and 7.70. C took about 23 minutes and 9.10, including the interview. So C cost only about 18% more than B, and it got an interview, three reviews and an architecture test.",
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
    notes:
      "So if nobody reads the code, what do I spend my time on? On the result. I check carefully that the app does what I need, and how it does it. And the edge cases that are hard to click through by hand, I don't test myself anymore. I send an agent.",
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
    notes:
      "For that we need MCP. The easiest way to think about it: MCP is USB-C for AI. Before, every tool had its own cable. Every browser, database or design tool needed its own integration. MCP is one standard plug. An API is a manual written for programmers. MCP is the same manual, written so that the AI itself knows when and how to use the tool.",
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
    notes:
      "One example is Playwright through MCP. The agent opens the app in a real browser, types values, clicks through it like a user, takes screenshots and reports what broke. For example: what happens with a salary of zero, a huge salary, or when the currency API is down. These are the cases I would never have the patience to test by hand.",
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
    notes: 'So far this was a salary calculator, and losing a few cents there would be funny. Real damage looks different. In July 2025, an AI agent on Replit deleted a production database, in the middle of a code freeze that was supposed to stop exactly that.',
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
    notes: 'Second: about 170 apps built with Lovable were open to anyone, because the database access rules were missing. That number comes from one researcher\'s scan, and the company disputes who is responsible.',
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
    notes: "Third: Veracode tested over a hundred models for four years. Only about 56% of coding tasks give secure code, and that number hasn't moved, even though the models got much smarter.",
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
    notes:
      "There's even a name for this: the 70% problem. AI gets you to about 70% of a working product incredibly fast. The last 30% is the slow part, and that part is yours: edge cases, security, performance and maintenance. Our experiment showed the same: all versions had all the features, and the difference was hiding in the last stretch.",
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
    notes: 'Remember the question from the beginning? Same one again. If AI writes the code, do you still need to know programming? Vote on your phone. ... And here is the comparison with the first time.',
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
    notes:
      "My answer: AI didn't replace developers, it replaced typing. You don't read every line anymore. You set the rules, you build the process, and you check the result. You're the senior now, and the AI is your very fast and very confident junior. And a junior is only as good as the rules you give it.",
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
    notes:
      "Let's see who was really paying attention. It's quiz time, on your phones. Answer fast: the faster you are, the more points you get. 20 seconds per question.",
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
    notes: 'One more thing before you go. They keep scaring us. AI will replace us. They will fire all of us.',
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
    steps: 3,
    panel: { kind: 'end' },
    notes:
      "But as you've seen today, even with AI you still need a programmer. And anyway, a new developer in a team is like a new ape joining the troop. Apes together strong. And they won't fire the whole troop, right?",
    render: () => {
      const step = useStep()
      const apes = 3 + (step >= 1 ? 1 : 0)
      return (
        <Slide kicker="But" title="AI still needs a programmer." size="md">
          <div style={{ display: 'flex', gap: 30, fontSize: 170, marginTop: 20 }}>
            {Array.from({ length: apes }).map((_, i) => (
              <motion.span key={i} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
                🦍
              </motion.span>
            ))}
            <R at={1}>
              <span style={{ fontSize: 40, color: 'var(--amber)', alignSelf: 'center' }}>← new dev</span>
            </R>
          </div>
          <R at={1}>
            <div className="title hl-teal" style={{ fontSize: 110, marginTop: 30 }}>
              Apes together strong.
            </div>
          </R>
          <R at={2}>
            <div className="sub" style={{ fontSize: 52 }}>
              And you can't fire the whole troop… right?
            </div>
          </R>
        </Slide>
      )
    },
  },
  {
    id: 'nevermind',
    section: 'One more thing',
    steps: 3,
    panel: { kind: 'end' },
    notes:
      "Well. Here are some news from the last months. Amazon, Meta, Intuit, Oracle, Barclays. Thousands of people at once. And in November alone, US companies blamed AI for about 21 thousand job cuts. So… well, never mind. Thank you!",
    render: () => {
      const step = useStep()
      const news = [
        ['Jan 2026', 'Amazon cuts 16,000 corporate jobs', -4, 'CBS News'],
        ['May 2026', 'Meta lays off 8,000, shifts money to AI', 3, 'CBS News'],
        ['2026', 'Intuit cuts 17% of staff to focus on AI', -2, 'CBS News'],
        ['FY 2026', 'Oracle sheds ~21,000 jobs in restructuring', 4, 'Reuters via Gulf News'],
        ['Oct 2026', 'Barclays to cut ~5,000 jobs as it uses more AI', -3, 'Gulf News'],
        ['Dec 2026', 'US firms blame AI for ~21,000 cuts in November', 2, 'Challenger, Gray & Christmas'],
      ] as const
      return (
        <div className="slide">
          <div style={{ position: 'relative', height: 600 }}>
            {news.map(([d, h, rot, src], i) => (
              <motion.div
                key={h}
                className="card"
                initial={{ opacity: 0, y: -80, rotate: 0 }}
                animate={{ opacity: step >= 2 ? 0.25 : 1, y: 0, rotate: rot }}
                transition={{ delay: step === 0 ? i * 0.35 : 0, type: 'spring', stiffness: 140, damping: 16 }}
                style={{ position: 'absolute', left: (i % 3) * 560, top: Math.floor(i / 3) * 270 + (i % 2) * 24 - 30, width: 520, background: '#f3efe6', color: '#12151c', borderColor: '#f3efe6' }}
              >
                <div style={{ fontSize: 22, color: '#6b7189', marginBottom: 10 }}>
                  {src} · {d}
                </div>
                <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.15, fontFamily: 'Georgia, serif' }}>{h}</div>
              </motion.div>
            ))}
          </div>
          <R at={1}>
            <div className="title" style={{ fontSize: 130, textAlign: 'center' }}>
              Well… <span className="hl-amber">never mind.</span>
            </div>
          </R>
          <R at={2}>
            <div style={{ textAlign: 'center', fontSize: 64, fontWeight: 700, marginTop: 10 }}>
              Thank you! <span className="hl-teal">Questions?</span>
            </div>
          </R>
        </div>
      )
    },
  },
  {
    id: 'sources',
    section: 'Finale',
    steps: 1,
    panel: { kind: 'end' },
    notes:
      "This slide stays here during the questions. All the numbers come from these sources. Two caveats: the Lovable number comes from one researcher's scan and the company disputes it, and the cost figures are API price equivalents from my own session logs.",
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
  if (!p) return { kind: 'wait', title: slide.section }
  return typeof p === 'function' ? p(step) : p
}
