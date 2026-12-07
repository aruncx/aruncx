'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import type { ProfileData } from '@/lib/types';

export function AdminProfileEditor({
  onNotify,
}: {
  onNotify: (type: 'success' | 'error', message: string) => void;
}) {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/profile')
      .then((r) => r.json())
      .then((res) => {
        if (res.ok && Array.isArray(res.data) && res.data[0]) {
          setProfile(res.data[0]);
        }
      })
      .catch(() => onNotify('error', 'Failed to load profile'))
      .finally(() => setLoading(false));
  }, [onNotify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: profile.id, data: profile }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || 'Save failed');
      onNotify('success', 'Profile updated successfully.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-sm text-slate-400">Loading profile...</div>;
  if (!profile) return <div className="p-8 text-sm text-rose-400">Profile record not found.</div>;

  const updateArrayField = (key: keyof ProfileData, raw: string) => {
    const arr = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setProfile({ ...profile, [key]: arr });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Profile Management</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Update biography, academic designation, interests, CV link, and profile photo.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/60">
        <Field
          label="Full Name"
          value={profile.name}
          onChange={(v) => setProfile({ ...profile, name: v })}
        />
        <Field
          label="Designation"
          value={profile.designation}
          onChange={(v) => setProfile({ ...profile, designation: v })}
        />
        <Field
          label="Department"
          value={profile.department}
          onChange={(v) => setProfile({ ...profile, department: v })}
        />
        <Field
          label="Institution"
          value={profile.institution}
          onChange={(v) => setProfile({ ...profile, institution: v })}
        />
        <Field
          label="Location"
          value={profile.location}
          onChange={(v) => setProfile({ ...profile, location: v })}
        />
        <Field
          label="Years of Experience"
          type="number"
          value={String(profile.years_experience || 11)}
          onChange={(v) => setProfile({ ...profile, years_experience: Number(v) || 0 })}
        />
        <Field
          label="Primary Tagline"
          value={profile.tagline}
          onChange={(v) => setProfile({ ...profile, tagline: v })}
        />
        <Field
          label="Alternative Tagline"
          value={profile.alt_tagline}
          onChange={(v) => setProfile({ ...profile, alt_tagline: v })}
        />
        <Field
          label="Profile Photo URL (Google Drive / HTTPS)"
          value={profile.profile_photo_url}
          onChange={(v) => setProfile({ ...profile, profile_photo_url: v })}
        />
        <Field
          label="CV / Resume URL (Google Drive / PDF)"
          value={profile.cv_url}
          onChange={(v) => setProfile({ ...profile, cv_url: v })}
        />
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
        <TextAreaField
          label="Short Bio (Homepage Hero)"
          rows={2}
          value={profile.short_bio}
          onChange={(v) => setProfile({ ...profile, short_bio: v })}
        />
        <TextAreaField
          label="Full Biography"
          rows={4}
          value={profile.full_bio}
          onChange={(v) => setProfile({ ...profile, full_bio: v })}
        />
        <TextAreaField
          label="Career Journey"
          rows={3}
          value={profile.career_journey}
          onChange={(v) => setProfile({ ...profile, career_journey: v })}
        />
        <TextAreaField
          label="Teaching Philosophy"
          rows={3}
          value={profile.teaching_philosophy}
          onChange={(v) => setProfile({ ...profile, teaching_philosophy: v })}
        />
        <TextAreaField
          label="Academic Contributions"
          rows={3}
          value={profile.academic_contributions}
          onChange={(v) => setProfile({ ...profile, academic_contributions: v })}
        />
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/60">
        <Field
          label="Research Interests (comma-separated)"
          value={profile.research_interests.join(', ')}
          onChange={(v) => updateArrayField('research_interests', v)}
        />
        <Field
          label="Technical Interests (comma-separated)"
          value={profile.technical_interests.join(', ')}
          onChange={(v) => updateArrayField('technical_interests', v)}
        />
        <Field
          label="Professional Skills (comma-separated)"
          value={profile.skills.join(', ')}
          onChange={(v) => updateArrayField('skills', v)}
        />
        <Field
          label="Software & Tools (comma-separated)"
          value={profile.tools.join(', ')}
          onChange={(v) => updateArrayField('tools', v)}
        />
        <Field
          label="Subjects Handled (comma-separated)"
          value={profile.subjects_handled.join(', ')}
          onChange={(v) => updateArrayField('subjects_handled', v)}
        />
        <Field
          label="Laboratory Courses (comma-separated)"
          value={profile.lab_courses.join(', ')}
          onChange={(v) => updateArrayField('lab_courses', v)}
        />
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
        {label}
      </label>
      <input
        type={type}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
      />
    </div>
  );
}
