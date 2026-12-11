import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import EventLayout from './layouts/EventLayout';
import Confirmation from './pages/Confirmation';
import Dashboard from './pages/Dashboard';
import EventFormBuilder from './pages/EventFormBuilder';
import EventLanding from './pages/EventLanding';
import EventOverview from './pages/EventOverview';
import EventParticipants from './pages/EventParticipants';
import EventPublish from './pages/EventPublish';
import EventTickets from './pages/EventTickets';
import Events from './pages/Events';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import PublicEvent from './pages/PublicEvent';
import Register from './pages/Register';

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/event/:slug" element={<PublicEvent />} />
            <Route path="/confirmation/:code" element={<Confirmation />} />

            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/events" element={<Events />} />
                    <Route path="/events/:eventId" element={<EventLayout />}>
                        <Route index element={<EventOverview />} />
                        <Route path="landing" element={<EventLanding />} />
                        <Route path="form" element={<EventFormBuilder />} />
                        <Route path="tickets" element={<EventTickets />} />
                        <Route
                            path="participants"
                            element={<EventParticipants />}
                        />
                        <Route path="publish" element={<EventPublish />} />
                    </Route>
                    <Route path="/profile" element={<Profile />} />
                </Route>
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}

export default App;
