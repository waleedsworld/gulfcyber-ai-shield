import React, { useMemo, useState } from 'react';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  ArrowRight,
  Lock,
  FileText,
  UserCheck,
  Globe2,
  ClipboardList,
} from 'lucide-react';
import { Link } from 'react-router-dom';

type Answer = 'yes' | 'partial' | 'no';

interface Question {
  id: string;
  text: string;
  hint: string;
}

interface Category {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  weight: number;
  questions: Question[];
}

// GCC data-protection (PDPL / DPL) readiness checklist. Fully client-side & deterministic.
const categories: Category[] = [
  {
    id: 'consent',
    title: 'Consent & Transparency',
    icon: UserCheck,
    weight: 1.2,
    questions: [
      {
        id: 'cookie-consent',
        text: 'Do you obtain explicit consent before setting non-essential cookies or trackers?',
        hint: 'GCC PDPLs require opt-in consent for non-essential processing.',
      },
      {
        id: 'privacy-policy',
        text: 'Do you publish a privacy policy that is accessible from every page?',
        hint: 'A clear, reachable privacy notice is a baseline requirement.',
      },
      {
        id: 'purpose-stated',
        text: 'Does your notice clearly state the purpose for each type of data collected?',
        hint: 'Purpose limitation must be disclosed to the data subject.',
      },
    ],
  },
  {
    id: 'rights',
    title: 'Data Subject Rights',
    icon: FileText,
    weight: 1.1,
    questions: [
      {
        id: 'access-request',
        text: 'Can users request a copy of the personal data you hold on them?',
        hint: 'Right of access is guaranteed under Saudi & UAE PDPL.',
      },
      {
        id: 'deletion',
        text: 'Do you offer a way for users to request deletion of their data?',
        hint: 'Right to erasure / correction must be actionable.',
      },
      {
        id: 'contact-dpo',
        text: 'Is there a published contact channel for privacy or data protection queries?',
        hint: 'Data subjects need a route to exercise their rights.',
      },
    ],
  },
  {
    id: 'security',
    title: 'Data Security',
    icon: Lock,
    weight: 1.3,
    questions: [
      {
        id: 'https',
        text: 'Is your entire site served over HTTPS with a valid certificate?',
        hint: 'Encryption in transit is a mandatory technical safeguard.',
      },
      {
        id: 'breach-plan',
        text: 'Do you have a documented data-breach notification process?',
        hint: 'GCC regulators require timely breach notification.',
      },
      {
        id: 'access-controls',
        text: 'Is access to personal data restricted to authorised staff only?',
        hint: 'Least-privilege access reduces breach exposure.',
      },
    ],
  },
  {
    id: 'transfers',
    title: 'Data Residency & Transfers',
    icon: Globe2,
    weight: 1.0,
    questions: [
      {
        id: 'residency',
        text: 'Do you know in which countries your user data is stored?',
        hint: 'Several GCC states restrict cross-border transfers.',
      },
      {
        id: 'transfer-basis',
        text: 'Do cross-border transfers rely on an approved legal basis?',
        hint: 'Adequacy, consent, or contractual safeguards are required.',
      },
    ],
  },
  {
    id: 'governance',
    title: 'Governance & Accountability',
    icon: ClipboardList,
    weight: 1.0,
    questions: [
      {
        id: 'record-processing',
        text: 'Do you maintain a record of the personal data you process?',
        hint: 'A processing register demonstrates accountability.',
      },
      {
        id: 'vendor-review',
        text: 'Do you review third-party vendors that handle user data?',
        hint: 'Processors must offer equivalent protection guarantees.',
      },
    ],
  },
];

const answerScore: Record<Answer, number> = { yes: 1, partial: 0.5, no: 0 };

const answerOptions: { value: Answer; label: string }[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'partial', label: 'Partial' },
  { value: 'no', label: 'No' },
];

const totalQuestions = categories.reduce((n, c) => n + c.questions.length, 0);

const bandFor = (pct: number) => {
  if (pct >= 80)
    return {
      label: 'Strong readiness',
      tone: 'text-cyber-teal',
      badge: 'default' as const,
      icon: CheckCircle2,
      blurb: 'Your site aligns well with GCC data-protection expectations. Run a full scan to confirm.',
    };
  if (pct >= 50)
    return {
      label: 'Some gaps',
      tone: 'text-yellow-400',
      badge: 'secondary' as const,
      icon: AlertTriangle,
      blurb: 'You have a foundation in place, but several controls need attention before you are compliant.',
    };
  return {
    label: 'High risk',
    tone: 'text-destructive',
    badge: 'destructive' as const,
    icon: XCircle,
    blurb: 'Significant gaps remain. Address the flagged areas below to reduce regulatory exposure.',
  };
};

const Readiness = () => {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === totalQuestions;

  const setAnswer = (qid: string, value: Answer) =>
    setAnswers((prev) => ({ ...prev, [qid]: value }));

  const results = useMemo(() => {
    const perCategory = categories.map((cat) => {
      const max = cat.questions.length;
      const raw = cat.questions.reduce(
        (sum, q) => sum + (answers[q.id] ? answerScore[answers[q.id]] : 0),
        0
      );
      const pct = max > 0 ? Math.round((raw / max) * 100) : 0;
      const weaknesses = cat.questions.filter((q) => answers[q.id] && answers[q.id] !== 'yes');
      return { cat, raw, max, pct, weaknesses };
    });

    const weightedEarned = perCategory.reduce((s, r) => s + (r.raw / r.max) * r.cat.weight, 0);
    const weightedMax = categories.reduce((s, c) => s + c.weight, 0);
    const overall = Math.round((weightedEarned / weightedMax) * 100);

    return { perCategory, overall };
  }, [answers]);

  const reset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const band = bandFor(results.overall);
  const BandIcon = band.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <Header />
      <div className="container mx-auto px-4 pt-24 pb-16 max-w-4xl">
        {/* Intro */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r from-cyber-purple to-cyber-teal mb-5 shadow-[0_0_40px_hsl(var(--cyber-purple)/0.4)]">
            <ShieldCheck className="w-8 h-8 text-cyber-light" />
          </div>
          <Badge variant="secondary" className="mb-4">
            Free 2-minute self-assessment
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-cyber-teal bg-clip-text text-transparent">
            Compliance Readiness Check
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Answer {totalQuestions} quick questions to gauge how prepared your website is for GCC
            data-protection laws — before you run a full scan.
          </p>
        </div>

        {/* Sticky-ish progress */}
        <Card className="mb-8">
          <CardContent className="py-4 flex items-center gap-4">
            <Progress value={(answeredCount / totalQuestions) * 100} className="flex-1" />
            <span className="text-sm text-muted-foreground whitespace-nowrap tabular-nums">
              {answeredCount} / {totalQuestions} answered
            </span>
          </CardContent>
        </Card>

        {/* Results panel */}
        {submitted && (
          <Card className="mb-10 border-primary/30 shadow-[0_0_40px_hsl(var(--cyber-purple)/0.15)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BandIcon className={`h-6 w-6 ${band.tone}`} />
                Your Readiness Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="text-center shrink-0">
                  <div className={`text-6xl font-bold ${band.tone} tabular-nums`}>
                    {results.overall}
                    <span className="text-2xl text-muted-foreground">/100</span>
                  </div>
                  <Badge variant={band.badge} className="mt-2">
                    {band.label}
                  </Badge>
                </div>
                <p className="text-muted-foreground">{band.blurb}</p>
              </div>

              <div className="mt-8 space-y-4">
                {results.perCategory.map(({ cat, pct, weaknesses }) => {
                  const Icon = cat.icon;
                  return (
                    <div key={cat.id}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="flex items-center gap-2 text-sm font-medium">
                          <Icon className="h-4 w-4 text-cyber-teal" />
                          {cat.title}
                        </span>
                        <span className="text-sm text-muted-foreground tabular-nums">{pct}%</span>
                      </div>
                      <Progress value={pct} className="h-2" />
                      {weaknesses.length > 0 && (
                        <ul className="mt-2 ml-6 space-y-1">
                          {weaknesses.map((q) => (
                            <li
                              key={q.id}
                              className="text-xs text-muted-foreground flex items-start gap-2"
                            >
                              <AlertTriangle className="h-3 w-3 text-yellow-400 mt-0.5 shrink-0" />
                              <span>{q.hint}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                <Button variant="outline" onClick={reset}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Retake
                </Button>
                <Button variant="cyber" asChild>
                  <Link to="/compliance-check">
                    Run a full compliance scan
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Questionnaire */}
        <div className="space-y-6">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Card key={cat.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Icon className="h-5 w-5 text-cyber-teal" />
                    {cat.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  {cat.questions.map((q) => {
                    const current = answers[q.id];
                    return (
                      <div
                        key={q.id}
                        className="flex flex-col md:flex-row md:items-center gap-3 md:gap-6 pb-4 border-b border-border last:border-0 last:pb-0"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{q.text}</p>
                          <p className="text-xs text-muted-foreground mt-1">{q.hint}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          {answerOptions.map((opt) => (
                            <Button
                              key={opt.value}
                              type="button"
                              size="sm"
                              variant={current === opt.value ? 'cyber' : 'outline'}
                              aria-pressed={current === opt.value}
                              onClick={() => setAnswer(q.id, opt.value)}
                            >
                              {opt.label}
                            </Button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Submit */}
        <div className="text-center mt-8">
          <Button
            size="lg"
            variant="cyber"
            className="px-10"
            disabled={!allAnswered}
            onClick={() => {
              setSubmitted(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            {allAnswered
              ? 'See my readiness score'
              : `Answer ${totalQuestions - answeredCount} more to continue`}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Readiness;
