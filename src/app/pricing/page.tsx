import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Simple, transparent pricing for ToneGuard. Free forever for casual use, Pro for active moderators, Team for HR and compliance.',
};

const tiers = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'For casual moderators checking a specific thread once a day.',
    features: [
      '50 messages per analysis',
      '3 analyses per day',
      'All 6 toxicity attributes',
      'Real-time heatmap',
      'Click-to-expand message details',
    ],
    excluded: ['PDF & CSV export', 'Saved report history', 'Sentiment analysis', 'Custom thresholds'],
    cta: 'Get Started Free',
    href: '/analyze',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/month',
    description: 'For active community managers and regular moderators.',
    features: [
      '500 messages per analysis',
      'Unlimited analyses per day',
      'All 6 toxicity attributes',
      'Real-time heatmap',
      'PDF and CSV export',
      'Saved report history (90 days)',
      'Sentiment analysis (v2)',
      'Language detection (v2)',
      'Custom toxicity thresholds (v2)',
    ],
    excluded: [],
    cta: 'Start Pro Trial',
    href: '/analyze',
    highlighted: true,
  },
  {
    name: 'Team',
    price: '$49',
    period: '/month',
    description: 'For HR teams and organizations with compliance requirements.',
    features: [
      '2,000 messages per analysis',
      'Everything in Pro',
      'Up to 5 team member seats',
      'Shared report library',
      'Compliance-ready PDF reports',
      'Priority analysis queue',
    ],
    excluded: [],
    cta: 'Start Team Trial',
    href: '/analyze',
    highlighted: false,
  },
];

const faqs = [
  {
    q: 'How does ToneGuard score messages?',
    a: 'ToneGuard uses Google\'s Perspective API to score each message across 6 toxicity attributes: Toxicity, Severe Toxicity, Insult, Profanity, Threat, and Identity Attack. Each score ranges from 0.0 to 1.0, where higher scores indicate higher probability of that attribute.',
  },
  {
    q: 'Is my data stored?',
    a: 'For anonymous and free users, messages are processed and immediately discarded — nothing is stored server-side. For Pro and Team users, analysis scores (not original message text) are saved to your report history. Original text is only stored if you explicitly choose to save the report.',
  },
  {
    q: 'What formats can I upload?',
    a: 'ToneGuard accepts CSV and TSV files. It works with exports from Slack, Discord, and most community platforms. The system auto-detects the message column, or you can select it manually.',
  },
  {
    q: 'What happens if I hit my message limit?',
    a: 'Free users can analyze up to 50 messages per batch, 3 times per day. If you exceed the limit, you\'ll be prompted to upgrade. Pro supports 500 messages; Team supports 2,000.',
  },
  {
    q: 'Can I try Pro features before paying?',
    a: 'Yes! Export and saved history features are available during a free trial period. Start analyzing for free and upgrade when you need more capacity.',
  },
  {
    q: 'What languages are supported?',
    a: 'Currently, ToneGuard defaults to English analysis via the Perspective API. Language detection and multilingual support are coming in v2.',
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="text-center mb-12">
        <h1 className="text-[2rem] font-heading font-bold text-text-primary">
          Simple, transparent pricing
        </h1>
        <p className="mt-3 text-text-secondary">
          Free forever for casual use. Upgrade when you need more.
        </p>
      </div>

      {/* Tier cards */}
      <div className="grid gap-6 sm:grid-cols-3 mb-16 items-start">
        {tiers.map((tier, i) => (
          <div
            key={tier.name}
            className={`rounded-lg border p-6 flex flex-col transition-all duration-normal animate-fade-in-up stagger-${i + 1} ${
              tier.highlighted
                ? 'border-primary ring-1 ring-primary/20 bg-surface shadow-md relative'
                : 'border-border bg-surface hover:shadow-sm hover:border-primary/20'
            }`}
          >
            {tier.highlighted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary text-white shadow-sm px-3 py-0.5">Most Popular</Badge>
              </div>
            )}
            <div className="mb-4">
              <h3 className="text-[1.125rem] font-heading font-semibold text-text-primary">
                {tier.name}
              </h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-[2rem] font-bold text-text-primary leading-none">{tier.price}</span>
                <span className="text-sm text-text-secondary">{tier.period}</span>
              </div>
              <p className="mt-3 text-sm text-text-secondary leading-relaxed">{tier.description}</p>
            </div>

            <ul className="mb-6 flex-1 space-y-2.5">
              {tier.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-text-primary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" className="mt-0.5 shrink-0">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {f}
                </li>
              ))}
              {tier.excluded.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-text-secondary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E7E5E4" strokeWidth="2" className="mt-0.5 shrink-0">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>

            <Link href={tier.href}>
              <Button
                variant={tier.highlighted ? 'primary' : 'secondary'}
                className="w-full"
              >
                {tier.cta}
              </Button>
            </Link>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div className="mx-auto max-w-2xl">
        <h2 className="text-[1.5rem] font-heading font-semibold text-text-primary text-center mb-8">
          Frequently asked questions
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="group rounded-lg border border-border bg-surface transition-colors duration-fast hover:border-primary/20"
            >
              <summary className="flex cursor-pointer items-center justify-between px-5 py-3.5 text-sm font-medium text-text-primary select-none list-none [&::-webkit-details-marker]:hidden">
                {faq.q}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="shrink-0 ml-4 text-text-secondary transition-transform duration-normal group-open:rotate-180"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </summary>
              <div className="px-5 pb-4 text-sm text-text-secondary leading-relaxed">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
