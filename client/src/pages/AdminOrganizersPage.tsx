import React, { useEffect, useState } from 'react';
import { ShieldCheck, Building2, CheckCircle2, XCircle, Globe, Users, Calendar } from 'lucide-react';
import { adminService } from '@/services/admin';
import type { PendingOrganizer, PlatformAnalyticsResponse } from '@/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';

export default function AdminOrganizersPage() {
  const [organizers, setOrganizers] = useState<PendingOrganizer[]>([]);
  const [analytics, setAnalytics] = useState<PlatformAnalyticsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [orgs, stats] = await Promise.all([
        adminService.getPendingOrganizers(),
        adminService.getPlatformAnalytics().catch(() => null),
      ]);
      setOrganizers(orgs || []);
      setAnalytics(stats);
    } catch {
      toast('error', 'Failed to load pending organizers.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (userId: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      setBusyId(userId);
      const reason = status === 'REJECTED' ? 'Did not meet verification criteria' : undefined;
      await adminService.verifyOrganizer(userId, status, reason);
      toast('success', `Organizer ${status.toLowerCase()}.`);
      setOrganizers((prev) => prev.filter((o) => o.user_id !== userId));
    } catch {
      toast('error', 'Action failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="container-main max-w-6xl space-y-8">
        {/* Header */}
        <div className="bg-white border border-zinc-200 rounded-xl p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-4 h-4 text-black" />
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              Admin Governance
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-black">
            Approve Organizers
          </h1>
          <p className="text-sm text-zinc-600 mt-2">
            Verify corporate and institutional organizers before they can publish hiring challenges.
          </p>
        </div>

        {/* Platform Snapshot */}
        {analytics && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
              <span className="text-xs font-mono uppercase text-zinc-500">Students</span>
              <div className="text-2xl font-extrabold font-mono text-black mt-1">{analytics.total_students}</div>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
              <span className="text-xs font-mono uppercase text-zinc-500">Organizers</span>
              <div className="text-2xl font-extrabold font-mono text-black mt-1">{analytics.total_organizers}</div>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
              <span className="text-xs font-mono uppercase text-zinc-500">Total Events</span>
              <div className="text-2xl font-extrabold font-mono text-black mt-1">{analytics.total_events}</div>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
              <span className="text-xs font-mono uppercase text-zinc-500">Active Events</span>
              <div className="text-2xl font-extrabold font-mono text-black mt-1">{analytics.active_events}</div>
            </div>
          </div>
        )}

        {/* Pending Queue */}
        <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-black">Pending Organizer Requests</h2>
            <Badge variant="outline">{organizers.length} Pending</Badge>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-sm font-mono text-zinc-500">Loading requests...</div>
          ) : organizers.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-black">All organizer requests reviewed</p>
              <p className="text-xs text-zinc-500 mt-1">There are no pending organizer verifications right now.</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-200">
              {organizers.map((org) => (
                <div
                  key={org.user_id}
                  className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-black" />
                      <h3 className="text-lg font-bold text-black">{org.organization_name}</h3>
                      <Badge variant="outline">{org.verification_status}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-500">
                      <span>Email: {org.email}</span>
                      <span>CIN: {org.cin}</span>
                      {org.website && (
                        <a
                          href={org.website}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-black hover:underline"
                        >
                          <Globe className="w-3 h-3" /> Website
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      disabled={busyId === org.user_id}
                      onClick={() => handleVerify(org.user_id, 'APPROVED')}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1.5" /> Approve
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === org.user_id}
                      onClick={() => handleVerify(org.user_id, 'REJECTED')}
                    >
                      <XCircle className="w-4 h-4 mr-1.5" /> Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
