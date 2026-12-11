import { useEffect, useState } from 'react';
import api from '../lib/api';
import { AuthContext } from './AuthContext';

export default function AuthProvider({ children }) {
    const [organization, setOrganization] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        api.get('/organizations/me')
            .then(({ data }) => {
                if (active) setOrganization(data.organization);
            })
            .catch(() => {
                if (active) setOrganization(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const login = async (email, password) => {
        const { data } = await api.post('/organizations/login', {
            email,
            password,
        });

        setOrganization(data.organization);
        return data.organization;
    };

    const register = async (payload) => {
        const { data } = await api.post('/organizations/register', payload);

        setOrganization(data.organization);
        return data.organization;
    };

    const logout = async () => {
        try {
            await api.post('/organizations/logout');
        } finally {
            setOrganization(null);
        }
    };

    const updateOrganization = (nextOrganization) => {
        setOrganization(nextOrganization);
    };

    return (
        <AuthContext.Provider
            value={{
                organization,
                loading,
                login,
                register,
                logout,
                updateOrganization,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
