import { CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import ErrorAlert from '../components/ErrorAlert';
import ImageUpload from '../components/ImageUpload';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../lib/api';
import { btnPrimary, inputClass, labelClass } from '../lib/styles';

export default function Profile() {
    const { organization, updateOrganization } = useAuth();

    const [form, setForm] = useState({
        name: organization?.name || '',
        phone: organization?.phone || '',
        description: organization?.description || '',
        logo: organization?.logo || '',
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [saving, setSaving] = useState(false);

    const handleChange = (event) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setSaving(true);

        try {
            const { data } = await api.put('/organizations/profile', form);
            updateOrganization(data.organization);
            setSuccess('Organization profile updated.');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <PageHeader
                title="Organization profile"
                description="These details appear on your dashboard and public event pages."
            />

            <form
                onSubmit={handleSubmit}
                className="mt-6 max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
                <ErrorAlert message={error} />

                {success && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        {success}
                    </div>
                )}

                <div>
                    <label htmlFor="name" className={labelClass}>
                        Organization name
                    </label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        maxLength={120}
                        value={form.name}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className={labelClass}>Email</label>
                    <input
                        type="email"
                        value={organization?.email || ''}
                        disabled
                        className={inputClass}
                    />
                    <p className="mt-1 text-xs text-slate-500">
                        The login email cannot be changed.
                    </p>
                </div>

                <div>
                    <label htmlFor="phone" className={labelClass}>
                        Phone
                    </label>
                    <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={handleChange}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label htmlFor="description" className={labelClass}>
                        About the organization
                    </label>
                    <textarea
                        id="description"
                        name="description"
                        rows={4}
                        maxLength={1000}
                        value={form.description}
                        onChange={handleChange}
                        placeholder="A short description of your organization."
                        className={inputClass}
                    />
                </div>

                <ImageUpload
                    label="Organization logo"
                    value={form.logo}
                    onChange={(logo) => setForm({ ...form, logo })}
                    type="organization"
                />

                <div className="flex justify-end border-t border-slate-100 pt-5">
                    <button
                        type="submit"
                        disabled={saving}
                        className={btnPrimary}
                    >
                        {saving && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        {saving ? 'Saving...' : 'Save changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}
