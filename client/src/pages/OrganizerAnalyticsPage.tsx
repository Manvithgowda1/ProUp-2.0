import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  XCircle,
  Users,
  Layers,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { eventsService } from '@/services/events';
import type { MyEventResponse } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function OrganizerAnalyticsPage() {
  const [events, setEvents] = useState<MyEventResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadMyEvents();
  }, []);

  const loadMyEvents = async () => {
    try {
      setIsLoading(true);
      const data = await eventsService.getMyEvents();
      setEvents(data || []);
    } catch {
      toast('error', 'Failed to load event analytics.');
    } finally {
      setIsLoading(false);
    }
  };

  const approvedCount = events.filter((e) => e.is_approved).length;
  const pendingCount = events.filter(
    (e) => e.status === 'PENDING_APPROVAL' || e.status === 'DRAFT'
  ).length;
  const totalRegistrations = events.reduce((acc, e) => acc + (e.registrations_count || 0), 0);
  const totalPresent = events.reduce((acc, e) => acc + (e.present_count || 0), 0);

  const renderApprovalBadge = (ev: MyEventResponse) => {
    if (ev.is_approved) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-black text-white">
          <CheckCircle2 className="w-3.5 h-3.5" /> Approved ({ev.status})
        </span>
      );
    }
    if (ev.status === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono border border-black text-black bg-zinc-100">
          <XCircle className="w-3.5 h-3.5" /> Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono border border-zinc-300 text-zinc-700 bg-zinc-50">
        <Clock className="w-3.5 h-3.5" /> Pending Approval
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="container-main max-w-6xl space-y-8">
        {/* Header */}
        <div className="bg-white border border-zinc-200 rounded-xl p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-black" />
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              Organizer Analytics
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-black">
            Approval Status & Event Analytics
          </h1>
          <p className="text-sm text-zinc-600 mt-2">
            Track admin approval status for every submitted event alongside candidate registrations, attendance, and round metrics.
          </p>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
            <span className="text-xs font-mono uppercase text-zinc-500 block mb-2">Total Events</span>
            <div className="text-3xl font-extrabold font-mono text-black">{events.length}</div>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
            <span className="text-xs font-mono uppercase text-zinc-500 block mb-2">Approved Events</span>
            <div className="text-3xl font-extrabold font-mono text-black">{approvedCount}</div>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
            <span className="text-xs font-mono uppercase text-zinc-500 block mb-2">Pending Approval</span>
            <div className="text-3xl font-extrabold font-mono text-black">{pendingCount}</div>
          </div>
          <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
            <span className="text-xs font-mono uppercase text-zinc-500 block mb-2">Total Registrations</span>
            <div className="text-3xl font-extrabold font-mono text-black">{totalRegistrations}</div>
            <p className="text-xs text-zinc-500 mt-1">{totalPresent} marked present</p>
          </div>
        </div>

        {/* Per-Event Approval & Analytics Table */}
        <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-black">Event-by-Event Breakdown</h2>
            <Link to="/organizer/events/new">
              <Button size="sm">Create Event</Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-sm text-zinc-500 font-mono">Loading analytics...</div>
          ) : events.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-zinc-600 mb-4">You have not created any events yet.</p>
              <Link to="/organizer/events/new">
                <Button>Create Your First Event</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-zinc-200">
              {events.map((ev) => (
                <div
                  key={ev.event_id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-zinc-50 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg font-bold text-black">{ev.title}</h3>
                      {renderApprovalBadge(ev)}
                      <Badge variant="outline">{ev.event_type}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(ev.event_date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {ev.registrations_count} registered ({ev.present_count} present)
                      </span>
                      <span className="flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5" />
                        {ev.rounds_count || 0} rounds
                      </span>
                    </div>
                    {ev.status === 'REJECTED' && ev.rejection_reason && (
                      <p className="text-xs text-zinc-700 bg-zinc-100 border border-zinc-300 rounded px-2.5 py-1 inline-block mt-1">
                        Rejection reason: {ev.rejection_reason}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    <Link to={`/organizer/events/${ev.event_id}/analytics`}>
                      <Button variant="outline" size="sm">
                        Detailed Analytics <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                      </Button>
                    </Link>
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
