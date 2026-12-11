import {
    Building2,
    CalendarDays,
    LayoutDashboard,
    LogOut,
    Menu,
    Plus,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/events', label: 'Events', icon: CalendarDays },
    { to: '/profile', label: 'Organization', icon: Building2 },
];

function navClass({ isActive }) {
    return `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
        isActive
            ? 'bg-indigo-50 text-indigo-700'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;
}

function OrganizationCard({ organization }) {
    const initial = organization?.name?.trim().charAt(0).toUpperCase() || 'E';

    return (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            {organization?.logo ? (
                <img
                    src={organization.logo}
                    alt={organization.name}
                    className="h-10 w-10 rounded-lg object-cover"
                />
            ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
                    {initial}
                </div>
            )}
            <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                    {organization?.name}
                </p>
                <p className="truncate text-xs text-slate-500">
                    {organization?.email}
                </p>
            </div>
        </div>
    );
}

export default function DashboardLayout() {
    const { organization, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login', { replace: true });
    };

    return (
        <div className="min-h-screen bg-slate-100">
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-slate-200 bg-white lg:flex">
                <div className="flex h-full flex-col p-5">
                    <NavLink
                        to="/dashboard"
                        className="flex items-center gap-2 text-lg font-bold text-slate-900"
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
                            <CalendarDays className="h-5 w-5" />
                        </span>
                        Event Platform
                    </NavLink>

                    <div className="mt-6">
                        <OrganizationCard organization={organization} />
                    </div>

                    <NavLink
                        to="/events?new=1"
                        className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                        <Plus className="h-4 w-4" />
                        Create event
                    </NavLink>

                    <nav className="mt-6 space-y-1">
                        {links.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                end={link.end}
                                className={navClass}
                            >
                                <link.icon className="h-4 w-4" />
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="mt-auto border-t border-slate-200 pt-4">
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                            <LogOut className="h-4 w-4" />
                            Log out
                        </button>
                    </div>
                </div>
            </aside>

            <div className="lg:pl-72">
                <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
                    <NavLink
                        to="/dashboard"
                        className="flex items-center gap-2 text-base font-bold text-slate-900"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                            <CalendarDays className="h-4 w-4" />
                        </span>
                        Event Platform
                    </NavLink>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((open) => !open)}
                        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100"
                        aria-label="Toggle navigation"
                    >
                        {mobileOpen ? (
                            <X className="h-5 w-5" />
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                </header>

                {mobileOpen && (
                    <div className="border-b border-slate-200 bg-white p-4 lg:hidden">
                        <OrganizationCard organization={organization} />

                        <NavLink
                            to="/events?new=1"
                            onClick={() => setMobileOpen(false)}
                            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
                        >
                            <Plus className="h-4 w-4" />
                            Create event
                        </NavLink>

                        <nav className="mt-4 space-y-1">
                            {links.map((link) => (
                                <NavLink
                                    key={link.to}
                                    to={link.to}
                                    end={link.end}
                                    onClick={() => setMobileOpen(false)}
                                    className={navClass}
                                >
                                    <link.icon className="h-4 w-4" />
                                    {link.label}
                                </NavLink>
                            ))}

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                            >
                                <LogOut className="h-4 w-4" />
                                Log out
                            </button>
                        </nav>
                    </div>
                )}

                <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-10">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
