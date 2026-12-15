import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, XCircle, Building2 } from 'lucide-react';
import { adminService } from '@/services/admin';
import type { PendingEvent } from '@/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';

export default function AdminEventsPage() {
  const [events, setEvents] = useState<PendingEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setIsLoading(true);
      const data = await adminService.getPendingEvents();
      setEvents(data || []);
    } catch {
      toast('error', 'Failed to load pending events.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleModerate = async (eventId: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      setBusyId(eventId);
      const reason = status === 'REJECTED' ? 'Does not meet event guidelines' : undefined;
      await adminService.moderateEvent(eventId, status, reason);
      toast('success', `Event ${status.toLowerCase()}.`);
      setEvents((prev) => prev.filter((e) => e.event_id !== eventId));
    } catch {
      toast('error', 'Moderation action failed.');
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
            <Calendar className="w-4 h-4 text-black" />
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              Admin Moderation
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-black">
            Approve Events
          </h1>
          <p className="text-sm text-zinc-600 mt-2">
            Review organizer-submitted hackathons and hiring challenges before making them live for students.
          </p>
        </div>

        {/* Pending Events List */}
        <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-black">Pending Event Submissions</h2>
            <Badge variant="outline">{events.length} Pending</Badge>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-sm font-mono text-zinc-500">Loading events...</div>
          ) : events.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-black">No pending events</p>
              <p className="text-xs text-zinc-500 mt-1">All submitted events have been moderated.</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-200">
              {events.map((ev) => (
                <div key={ev.event_id} className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-black">{ev.title}</h3>
                        <Badge variant="outline">{ev.status}</Badge>
                        <Badge variant="secondary">{ev.event_type}</Badge>
                        <Badge variant="outline">{ev.event_mode}</Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-500">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5" />
                          {ev.organization_name} ({ev.creator_email})
                        </span>
                        <span>Event Date: {new Date(ev.event_date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-zinc-600 pt-1">{ev.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        disabled={busyId === ev.event_id}
                        onClick={() => handleModerate(ev.event_id, 'APPROVED')}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1.5" /> Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === ev.event_id}
                        onClick={() => handleModerate(ev.event_id, 'REJECTED')}
                      >
                        <XCircle className="w-4 h-4 mr-1.5" /> Reject
                      </Button>
                    </div>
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
