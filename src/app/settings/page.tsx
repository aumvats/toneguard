'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';
import { Badge } from '@/components/ui/Badge';

type UsageData = {
  analyses_today: number;
  messages_this_month: number;
};

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [usage, setUsage] = useState<UsageData>({
    analyses_today: 0,
    messages_this_month: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      setUser(userData.user);

      if (userData.user) {
        try {
          // Get today's usage
          const today = new Date().toISOString().slice(0, 10);
          const { data: todayData } = await supabase
            .from('usage')
            .select('analyses_count, messages_count')
            .eq('user_id', userData.user.id)
            .eq('date', today)
            .single();

          // Get this month's total messages
          const monthStart = new Date();
          monthStart.setUTCDate(1);
          const { data: monthData } = await supabase
            .from('usage')
            .select('messages_count')
            .eq('user_id', userData.user.id)
            .gte('date', monthStart.toISOString().slice(0, 10));

          const monthTotal = (monthData ?? []).reduce(
            (sum, row) => sum + (row.messages_count ?? 0),
            0
          );

          setUsage({
            analyses_today: todayData?.analyses_count ?? 0,
            messages_this_month: monthTotal,
          });
        } catch {
          // Usage table may not exist yet — that's fine
        }
      }
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-[2rem] font-heading font-bold text-text-primary mb-8">
          Settings
        </h1>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 rounded-lg border border-border animate-skeleton" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-[2rem] font-heading font-bold text-text-primary mb-8">
        Settings
      </h1>

      <div className="space-y-6">
        {/* Profile */}
        <div className="rounded-lg border border-border bg-surface p-5">
          <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Profile</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">Email</span>
              <span className="text-sm text-text-primary">{user?.email ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">Plan</span>
              <Badge className="bg-primary/10 text-primary">Free</Badge>
            </div>
          </div>
        </div>

        {/* Usage */}
        <div className="rounded-lg border border-border bg-surface p-5">
          <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Usage</h2>
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-text-secondary">Analyses today</span>
                <span className="text-sm text-text-primary tabular-nums">
                  {usage.analyses_today} / 3
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-border/30 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-normal ease-out"
                  style={{
                    width: `${Math.min(100, (usage.analyses_today / 3) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-text-secondary">Messages this month</span>
                <span className="text-sm text-text-primary tabular-nums">
                  {usage.messages_this_month.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Upgrade */}
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-5 text-center">
          <p className="text-sm text-text-primary">
            Need more capacity? Upgrade to Pro for 500 messages per analysis and unlimited daily analyses.
          </p>
          <a
            href="/pricing"
            className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
          >
            View plans
          </a>
        </div>
      </div>
    </div>
  );
}
