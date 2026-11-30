import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { RequireAuth } from '@/components/auth/RequireAuth'
import { ScrollToTop } from '@/components/ScrollToTop'
import { CastingCallApplyPage } from '@/pages/CastingCallApplyPage'
import { ChatroomLobbyPage } from '@/pages/ChatroomLobbyPage'
import { ChatroomRoomPage } from '@/pages/ChatroomRoomPage'
import { CommunityPage } from '@/pages/CommunityPage'
import { EventsPage } from '@/pages/EventsPage'
import { HomePage } from '@/pages/HomePage'
import { InternshipApplyPage } from '@/pages/InternshipApplyPage'
import { LearnPage } from '@/pages/LearnPage'
import { LoginPage } from '@/pages/LoginPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { RegisterPage } from '@/pages/RegisterPage'
import { SubmitWorkPage } from '@/pages/SubmitWorkPage'
import { AdminApp } from '@/pages/admin/AdminApp'

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/casting-calls/:id"
          element={
            <RequireAuth>
              <CastingCallApplyPage />
            </RequireAuth>
          }
        />
        <Route
          path="/internships/:id"
          element={
            <RequireAuth>
              <InternshipApplyPage />
            </RequireAuth>
          }
        />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route
          path="/submit-work"
          element={
            <RequireAuth>
              <SubmitWorkPage />
            </RequireAuth>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <ProfilePage />
            </RequireAuth>
          }
        />
        <Route
          path="/chatroom"
          element={
            <RequireAuth>
              <ChatroomLobbyPage />
            </RequireAuth>
          }
        />
        <Route
          path="/chatroom/:roomId"
          element={
            <RequireAuth>
              <ChatroomRoomPage />
            </RequireAuth>
          }
        />
        <Route path="/admin/*" element={<AdminApp />} />
      </Routes>
    </BrowserRouter>
  )
}
