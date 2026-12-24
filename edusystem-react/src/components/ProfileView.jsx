import { useEffect, useMemo, useState } from 'react';

import { apiPost } from '@/lib/api';
import { roleOf } from '@/lib/session';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassCard } from '@/components/liquid-glass/glass-card';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { GlassBadge } from '@/components/liquid-glass/glass-badge';
import { toast } from '@/components/liquid-glass/glass-toast';

function accountTypeLabel(user) {
  const roles = roleOf(user);
  if (roles.isMainAdmin) return 'Main Admin (all permissions)';
  return roles.roleLabel;
}

export function ProfileView({ user }) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [contacts, setContacts] = useState([]);
  const [contactsError, setContactsError] = useState('');
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactQuery, setContactQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const isMainAdmin = roleOf(user).isMainAdmin;

  useEffect(() => {
    let cancelled = false;
    apiPost({ action: 'profile', token: localStorage.getItem('edusystem_token') ?? undefined })
      .then((data) => {
        if (cancelled) return;
        const profile = data?.profile ?? {};
        setEmail(String(profile.email ?? ''));
        setPhone(String(profile.phone ?? ''));
      })
      .catch(() => {
        // Profile load errors are non-blocking; the user can still edit and save.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isMainAdmin) return undefined;
    let cancelled = false;
    setContactsLoading(true);
    apiPost({ action: 'recovery_contacts', token: localStorage.getItem('edusystem_token') ?? undefined })
      .then((data) => {
        if (cancelled) return;
        setContacts(Array.isArray(data?.profiles) ? data.profiles : []);
        setContactsError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setContacts([]);
        setContactsError(err.message || 'Failed to load recovery contacts.');
      })
      .finally(() => {
        if (!cancelled) setContactsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isMainAdmin]);

  const filteredContacts = useMemo(() => {
    const needle = contactQuery.trim().toLowerCase();
    if (!needle) return contacts;
    return contacts.filter((c) =>
      [c.username, c.name, c.email, c.phone, c.category]
        .map((v) => String(v ?? '').toLowerCase())
        .some((v) => v.includes(needle)),
    );
  }, [contacts, contactQuery]);

  async function handleSave() {
    setSaving(true);
    setSavedMessage('');
    setSaveError('');
    try {
      await apiPost({
        action: 'save_profile',
        token: localStorage.getItem('edusystem_token') ?? undefined,
        email: email.trim(),
        phone: phone.trim(),
      });
      setSavedMessage('Profile saved.');
      toast('Profile saved.');
    } catch (err) {
      setSaveError(err.message || 'Failed to save profile.');
      toast(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="view profile-view flex flex-col gap-6">
      <h2>Profile</h2>
      <GlassCard className="p-6">
        <h3 className="mb-3 text-base font-semibold">My Account</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs opacity-70">Name</p>
            <p className="font-medium">{String(user.name ?? '').trim() || '—'}</p>
          </div>
          <div>
            <p className="text-xs opacity-70">Username</p>
            <p className="font-medium">{String(user.username ?? '').trim() || '—'}</p>
          </div>
          <div>
            <p className="text-xs opacity-70">Account Type</p>
            <p className="font-medium">{accountTypeLabel(user)}</p>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <GlassInput
            name="email"
            type="email"
            placeholder="name@example.com"
            aria-label="Email"
            value={email}
            onValueChange={setEmail}
          />
          <GlassInput
            name="phone"
            type="tel"
            placeholder="+63 9XX XXX XXXX"
            aria-label="Phone"
            value={phone}
            onValueChange={setPhone}
          />
        </div>
        <div className="mt-4 flex items-center gap-3">
          <GlassButton className="save-profile-btn" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </GlassButton>
          {savedMessage && <span className="text-sm">{savedMessage}</span>}
          {saveError && <span className="text-sm text-red-600 dark:text-red-400">{saveError}</span>}
        </div>
      </GlassCard>

      {isMainAdmin && (
        <GlassCard className="p-6">
          <h3 className="mb-3 text-base font-semibold">All Account Recovery Contacts</h3>
          <div className="toolbar recovery-search">
            <GlassInput
              type="search"
              placeholder="Search recovery contacts"
              aria-label="Search recovery contacts"
              value={contactQuery}
              onValueChange={setContactQuery}
            />
          </div>
          {contactsError && <p className="muted">{contactsError}</p>}
          {!contactsError && contactsLoading && <p className="muted">Loading recovery contacts…</p>}
          {!contactsError && !contactsLoading && (
            <table className="recovery-contacts-table w-full text-sm">
              <thead>
                <tr className="text-left opacity-70">
                  <th className="py-1 pr-4">Category</th>
                  <th className="py-1 pr-4">Username</th>
                  <th className="py-1 pr-4">Name</th>
                  <th className="py-1 pr-4">Recovery Email</th>
                  <th className="py-1 pr-4">Contact Number</th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-2 opacity-70">
                      No recovery contacts found.
                    </td>
                  </tr>
                ) : (
                  filteredContacts.map((c, i) => (
                    <tr
                      key={c.username || `${c.name}-${i}`}
                      className="border-t border-black/5 dark:border-white/10"
                    >
                      <td className="py-2 pr-4">
                        <GlassBadge>{String(c.category ?? '').trim() || '—'}</GlassBadge>
                      </td>
                      <td className="py-2 pr-4">{String(c.username ?? '').trim() || '—'}</td>
                      <td className="py-2 pr-4">{String(c.name ?? '').trim() || '—'}</td>
                      <td className="py-2 pr-4">{String(c.email ?? '').trim() || '—'}</td>
                      <td className="py-2 pr-4">{String(c.phone ?? '').trim() || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </GlassCard>
      )}
    </section>
  );
}

export default ProfileView;
