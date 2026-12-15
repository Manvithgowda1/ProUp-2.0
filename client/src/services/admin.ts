import api from './api';
import type {
  PendingOrganizer,
  PendingEvent,
  PlatformAnalyticsResponse,
} from '@/types';

export const getPendingOrganizers = async (): Promise<PendingOrganizer[]> => {
  const response = await api.get('/admin/organizers/pending');
  return response.data.data;
};

export const verifyOrganizer = async (
  userId: number,
  status: 'APPROVED' | 'REJECTED',
  rejectionReason?: string
): Promise<void> => {
  await api.post(`/admin/organizers/${userId}/verify`, {
    status,
    rejection_reason: rejectionReason,
  });
};

export const getPendingEvents = async (): Promise<PendingEvent[]> => {
  const response = await api.get('/admin/events/pending');
  return response.data.data;
};

export const moderateEvent = async (
  eventId: number,
  status: 'APPROVED' | 'REJECTED',
  rejectionReason?: string
): Promise<void> => {
  await api.post(`/admin/events/${eventId}/moderate`, {
    status,
    rejection_reason: rejectionReason,
  });
};

export const getPlatformAnalytics = async (): Promise<PlatformAnalyticsResponse> => {
  const response = await api.get('/admin/analytics');
  return response.data.data;
};

export const adminService = {
  getPendingOrganizers,
  verifyOrganizer,
  getPendingEvents,
  moderateEvent,
  getPlatformAnalytics,
};
