import { Routes, Route } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import RoleGuard from '@/components/layout/RoleGuard';

import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import EventsExplorerPage from '@/pages/EventsExplorerPage';
import EventDetailPage from '@/pages/EventDetailPage';
import EventRoundsPage from '@/pages/EventRoundsPage';
import CodingArenaPage from '@/pages/CodingArenaPage';
import AssessmentRunnerPage from '@/pages/AssessmentRunnerPage';
import AchievementsPage from '@/pages/AchievementsPage';
import OrganizerDashboardPage from '@/pages/OrganizerDashboardPage';
import OrganizerAnalyticsPage from '@/pages/OrganizerAnalyticsPage';
import CreateEventPage from '@/pages/CreateEventPage';
import EventAnalyticsPage from '@/pages/EventAnalyticsPage';
import BlogsPage from '@/pages/BlogsPage';
import AdminOrganizersPage from '@/pages/AdminOrganizersPage';
import AdminEventsPage from '@/pages/AdminEventsPage';
import AdminBlogsPage from '@/pages/AdminBlogsPage';
import ContactPage from '@/pages/ContactPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/events" element={<EventsExplorerPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Student routes */}
        <Route
          path="/events/:id/rounds"
          element={
            <RoleGuard allowedRoles={['student']}>
              <EventRoundsPage />
            </RoleGuard>
          }
        />
        <Route
          path="/coding/arena/:problemId"
          element={
            <RoleGuard allowedRoles={['student']}>
              <CodingArenaPage />
            </RoleGuard>
          }
        />
        <Route
          path="/assessments/:id"
          element={
            <RoleGuard allowedRoles={['student']}>
              <AssessmentRunnerPage />
            </RoleGuard>
          }
        />
        <Route
          path="/student/achievements"
          element={
            <RoleGuard allowedRoles={['student']}>
              <AchievementsPage />
            </RoleGuard>
          }
        />

        {/* Organizer routes */}
        <Route
          path="/organizer/dashboard"
          element={
            <RoleGuard allowedRoles={['organizer']}>
              <OrganizerDashboardPage />
            </RoleGuard>
          }
        />
        <Route
          path="/organizer/events/new"
          element={
            <RoleGuard allowedRoles={['organizer']}>
              <CreateEventPage />
            </RoleGuard>
          }
        />
        <Route
          path="/organizer/events/:id/analytics"
          element={
            <RoleGuard allowedRoles={['organizer']}>
              <EventAnalyticsPage />
            </RoleGuard>
          }
        />
        <Route
          path="/organizer/analytics"
          element={
            <RoleGuard allowedRoles={['organizer']}>
              <OrganizerAnalyticsPage />
            </RoleGuard>
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin/organizers"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <AdminOrganizersPage />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/events"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <AdminEventsPage />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/blogs"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <AdminBlogsPage />
            </RoleGuard>
          }
        />
      </Route>
    </Routes>
  );
}
