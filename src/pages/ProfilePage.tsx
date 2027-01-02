import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Edit3,
  Globe,
  Mail,
  MapPin,
  Phone,
  Plane,
  Save,
  ShieldCheck,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { EditorialDatePicker } from '../components/ui/EditorialDatePicker';
import { useApp } from '../context/AppContext';
import type { UserProfile } from '../types';
import { formatEditorialDate, getLocalISODate, isExpired } from '../utils/dateUtils';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CABIN_OPTIONS: Array<NonNullable<UserProfile['preferredCabin']>> = [
  'Economy',
  'Premium Economy',
  'Business',
  'First',
];

const SEAT_OPTIONS: Array<NonNullable<UserProfile['seatPreference']>> = [
  'Window',
  'Aisle',
  'Extra Legroom',
];

const GENDER_OPTIONS: Array<NonNullable<UserProfile['gender']>> = [
  'Male',
  'Female',
  'Other',
  'Prefer not to say',
];

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, showToast, activeBookingsCount } = useApp();
  const location = useLocation();
  const locationState = location.state as { justSignedUp?: boolean } | null;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isEditing, setIsEditing] = useState<boolean>(Boolean(locationState?.justSignedUp));
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth ?? '');
  const [gender, setGender] = useState<UserProfile['gender']>(user?.gender ?? '');
  const [cityCountry, setCityCountry] = useState(user?.cityCountry ?? '');
  const [passportNumber, setPassportNumber] = useState(user?.passportNumber ?? '');
  const [passportExpiry, setPassportExpiry] = useState(user?.passportExpiry ?? '');
  const [nationality, setNationality] = useState(user?.nationality ?? '');
  const [preferredCabin, setPreferredCabin] = useState<NonNullable<UserProfile['preferredCabin']>>(
    user?.preferredCabin ?? 'Economy'
  );
  const [seatPreference, setSeatPreference] = useState<NonNullable<UserProfile['seatPreference']>>(
    user?.seatPreference ?? 'Window'
  );
  const [avatarDataUrl, setAvatarDataUrl] = useState(user?.avatarDataUrl ?? '');

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setEmail(user.email);
    setPhone(user.phone);
    setDateOfBirth(user.dateOfBirth ?? '');
    setGender(user.gender ?? '');
    setCityCountry(user.cityCountry ?? '');
    setPassportNumber(user.passportNumber ?? '');
    setPassportExpiry(user.passportExpiry ?? '');
    setNationality(user.nationality ?? '');
    setPreferredCabin(user.preferredCabin ?? 'Economy');
    setSeatPreference(user.seatPreference ?? 'Window');
    setAvatarDataUrl(user.avatarDataUrl ?? '');
  }, [user]);

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{
          from: '/profile',
          authMessage: 'Please log in to view and manage your Traveler Profile.',
        }}
        replace
      />
    );
  }

  const initials = user.fullName
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const today = getLocalISODate(0);
  const currentYear = Number(today.slice(0, 4));

  const memberSinceLabel =
    formatEditorialDate(user.createdAt).fullDate ||
    formatEditorialDate(user.createdAt).shortDate;

  const passportStatus: {
    label: 'Not Added' | 'Expired' | 'Expiring Soon' | 'Valid';
    badgeClass: string;
    warning?: string;
  } = !passportExpiry
    ? {
        label: 'Not Added',
        badgeClass:
          'bg-[#EAE8E1] dark:bg-[#272724] text-[#575652] dark:text-neutral-300 border-[#D4D2CA] dark:border-[#32322E]',
      }
    : isExpired(passportExpiry, 0)
      ? {
          label: 'Expired',
          badgeClass:
            'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30',
          warning: 'This passport has expired. Renew it before booking international flights.',
        }
      : isExpired(passportExpiry, 6)
        ? {
            label: 'Expiring Soon',
            badgeClass:
              'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/25',
            warning:
              'Expiring within 6 months — most countries require at least 6 months of passport validity.',
          }
        : {
            label: 'Valid',
            badgeClass:
              'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
          };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Profile photo must be smaller than 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      setAvatarDataUrl(result);
      const res = updateProfile({ avatarDataUrl: result });
      if (res.ok) {
        showToast('Profile photo updated.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCancel = () => {
    setFullName(user.fullName);
    setEmail(user.email);
    setPhone(user.phone);
    setDateOfBirth(user.dateOfBirth ?? '');
    setGender(user.gender ?? '');
    setCityCountry(user.cityCountry ?? '');
    setPassportNumber(user.passportNumber ?? '');
    setPassportExpiry(user.passportExpiry ?? '');
    setNationality(user.nationality ?? '');
    setPreferredCabin(user.preferredCabin ?? 'Economy');
    setSeatPreference(user.seatPreference ?? 'Window');
    setAvatarDataUrl(user.avatarDataUrl ?? '');
    setError('');
    setIsEditing(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice('');

    if (fullName.trim().length < 2) {
      setError('Full Name must be at least 2 characters.');
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid phone number including country code.');
      return;
    }
    if (dateOfBirth && dateOfBirth > today) {
      setError('Date of Birth cannot be in the future.');
      return;
    }
    if (passportNumber.trim() && passportNumber.trim().length < 5) {
      setError('Passport number appears too short.');
      return;
    }

    const res = updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      dateOfBirth: dateOfBirth || undefined,
      gender: gender || undefined,
      cityCountry: cityCountry.trim() || undefined,
      passportNumber: passportNumber.trim().toUpperCase() || undefined,
      passportExpiry: passportExpiry || undefined,
      nationality: nationality.trim() || undefined,
      preferredCabin,
      seatPreference,
      avatarDataUrl: avatarDataUrl || undefined,
    });

    if (!res.ok) {
      setError(res.error || 'Unable to save profile changes.');
      return;
    }

    setIsEditing(false);
    setSavedNotice('Traveler profile saved. Passenger details will auto-fill during ticket booking.');
    showToast('Traveler profile updated.');
  };

  const inputClass = (editable: boolean) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm transition-colors ${
      editable
        ? 'border-[#DCD9D0] dark:border-white/20 bg-white dark:bg-[#141413] text-[#141413] dark:text-white focus:outline-none focus:border-[#0F2942] dark:border-[#8FA8C2]'
        : 'border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#0A1322] text-slate-700 dark:text-slate-200 cursor-default'
    }`;

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#F6F5F0] dark:bg-[#141413] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Onboarding / Save Banners */}
        {locationState?.justSignedUp && !savedNotice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-[#1B365D] text-white border border-[#0F2942] dark:border-[#8FA8C2]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 text-xs sm:text-sm">
              <ShieldCheck className="w-5 h-5 text-[#0F2942] dark:text-[#8FA8C2] shrink-0" />
              <span>
                Account created. Add your passport and seating preferences below for faster ticket
                checkout.
              </span>
            </div>
            <Link
              to="/flights"
              className="text-xs font-semibold uppercase tracking-wider text-[#0F2942] dark:text-[#8FA8C2] hover:underline shrink-0"
            >
              Browse Flights &rarr;
            </Link>
          </motion.div>
        )}

        {savedNotice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedNotice}</span>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs sm:text-sm text-red-700 dark:text-red-300 flex items-center gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Traveler Pass Header Card */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl bg-[#1B365D] dark:bg-[#1C1C1A] text-white border border-[#0F2942] dark:border-[#8FA8C2]/35 overflow-hidden shadow-xl"
        >
          <div className="px-6 sm:px-8 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#071426]/60">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
              <Plane className="w-3.5 h-3.5" />
              <span>Intrega Wings Traveler Pass</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-300 tabular-nums">
              <span>
                ID: <strong className="text-white font-mono">{user.travelerId}</strong>
              </span>
              <span className="hidden sm:inline text-white/25">|</span>
              <span className="hidden sm:inline">Member Since {memberSinceLabel}</span>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              {/* Avatar with Upload Trigger */}
              <div className="relative shrink-0">
                {avatarDataUrl ? (
                  <img
                    src={avatarDataUrl}
                    alt={user.fullName}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-[#0F2942] dark:border-[#8FA8C2]/60"
                  />
                ) : (
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#141517] dark:bg-[#F4F3EF] text-white dark:text-[#141517] font-serif text-2xl sm:text-3xl font-bold flex items-center justify-center border border-white/20">
                    {initials}
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Upload profile photo"
                  className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-white dark:bg-[#1C1C1A] text-[#141517] dark:text-[#F4F3EF] border border-[#DCD9D0] dark:border-[#32322E] shadow-md flex items-center justify-center hover:bg-[#141517] hover:text-white dark:hover:bg-[#F4F3EF] dark:hover:text-[#141517] transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="min-w-0">
                <h1 className="font-serif text-2xl sm:text-3xl font-medium truncate">
                  {user.fullName}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 flex items-center gap-1.5 mt-1 truncate">
                  <Mail className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2] shrink-0" />
                  <span>{user.email}</span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-slate-200">
                    {user.preferredCabin || 'Economy'} Preference
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-slate-200">
                    {user.seatPreference || 'Window'} Seat
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-[4px] border font-medium ${passportStatus.badgeClass}`}
                  >
                    Passport: {passportStatus.label}
                  </span>
                  <span className="sm:hidden px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-slate-200 tabular-nums">
                    Joined {memberSinceLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/my-bookings"
                className="px-4 py-2.5 rounded-xl border border-white/20 hover:border-[#0F2942] dark:hover:border-neutral-500 text-xs font-semibold uppercase tracking-wider text-white inline-flex items-center gap-2 transition-colors"
              >
                <Ticket className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
                <span>My Bookings ({activeBookingsCount})</span>
              </Link>

              {!isEditing && (
                <motion.button
                  id="edit-profile-btn"
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setSavedNotice('');
                    setError('');
                    setIsEditing(true);
                  }}
                  className="px-5 py-2.5 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </motion.button>
              )}
            </div>
          </div>
        </motion.section>

        {/* Editable Personal & Aviation Details Form */}
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Personal Details */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#E2DFD7] dark:border-[#2B2A27] pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F2942] dark:text-[#8FA8C2]">
                    01 &bull; Identity
                  </p>
                  <h2 className="font-serif text-xl font-medium text-[#141413] dark:text-white mt-0.5">
                    Personal Details
                  </h2>
                </div>
                <User className="w-5 h-5 text-[#0F2942] dark:text-[#8FA8C2]" />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    readOnly={!isEditing}
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter full legal name"
                    className={inputClass(isEditing)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    readOnly={!isEditing}
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className={inputClass(isEditing)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Phone Number (with Country Code) *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#0F2942] dark:text-[#8FA8C2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      readOnly={!isEditing}
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1700 000000"
                      className={`${inputClass(isEditing)} pl-10 tabular-nums`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <EditorialDatePicker
                    id="profile-dob"
                    label="Date of Birth"
                    placeholder="Select date of birth"
                    value={dateOfBirth}
                    maxDate={today}
                    yearRange={[1930, currentYear]}
                    disabled={!isEditing}
                    onChange={setDateOfBirth}
                  />
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Gender
                    </label>
                    <select
                      disabled={!isEditing}
                      value={gender}
                      onChange={(e) => setGender(e.target.value as UserProfile['gender'])}
                      className={inputClass(isEditing)}
                    >
                      <option value="">Select gender</option>
                      {GENDER_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    City &amp; Country
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#0F2942] dark:text-[#8FA8C2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      readOnly={!isEditing}
                      value={cityCountry}
                      onChange={(e) => setCityCountry(e.target.value)}
                      placeholder="e.g., Dhaka, Bangladesh"
                      className={`${inputClass(isEditing)} pl-10`}
                    />
                  </div>
                </div>
              </div>
            </motion.section>

            {/* Aviation & Passport Details */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#E2DFD7] dark:border-[#2B2A27] pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F2942] dark:text-[#8FA8C2]">
                    02 &bull; Flight Manifest
                  </p>
                  <h2 className="font-serif text-xl font-medium text-[#141413] dark:text-white mt-0.5">
                    Aviation &amp; Passport Details
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-[4px] border text-[10px] font-semibold uppercase tracking-wider ${passportStatus.badgeClass}`}
                  >
                    {passportStatus.label}
                  </span>
                  <Globe className="w-5 h-5 text-[#0F2942] dark:text-[#8FA8C2]" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Passport Number
                    </label>
                    <input
                      type="text"
                      readOnly={!isEditing}
                      value={passportNumber}
                      onChange={(e) => setPassportNumber(e.target.value.toUpperCase())}
                      placeholder="e.g., A08492014"
                      className={`${inputClass(isEditing)} font-mono uppercase tabular-nums`}
                    />
                  </div>
                  <EditorialDatePicker
                    id="profile-passport-expiry"
                    label="Passport Expiry Date"
                    placeholder="Select expiry date"
                    value={passportExpiry}
                    yearRange={[currentYear, currentYear + 15]}
                    disabled={!isEditing}
                    error={passportStatus.warning}
                    onChange={setPassportExpiry}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Nationality
                  </label>
                  <input
                    type="text"
                    readOnly={!isEditing}
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    placeholder="e.g., Bangladeshi"
                    className={inputClass(isEditing)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Preferred Cabin Class
                  </label>
                  <select
                    disabled={!isEditing}
                    value={preferredCabin}
                    onChange={(e) =>
                      setPreferredCabin(e.target.value as NonNullable<UserProfile['preferredCabin']>)
                    }
                    className={inputClass(isEditing)}
                  >
                    {CABIN_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Seat Preference
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {SEAT_OPTIONS.map((seat) => {
                      const active = seatPreference === seat;
                      return (
                        <button
                          key={seat}
                          type="button"
                          disabled={!isEditing}
                          onClick={() => setSeatPreference(seat)}
                          className={`py-2.5 px-2 rounded-xl border text-xs font-semibold transition-colors ${
                            active
                              ? 'border-[#0F2942] dark:border-[#8FA8C2] bg-[#0F2942]/15 text-[#141413] dark:text-[#F4F3EF]'
                              : 'border-[#E2DFD7] dark:border-[#2B2A27] text-slate-500 dark:text-slate-400'
                          } ${isEditing ? 'cursor-pointer hover:border-[#0F2942] dark:hover:border-neutral-500' : 'cursor-default'}`}
                        >
                          {seat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.section>
          </div>

          {isEditing && (
            <div className="flex items-center justify-end gap-3 pt-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={handleCancel}
                className="px-5 py-3 rounded-[4px] border border-[#D4D2CA] dark:border-white/20 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:border-slate-400 inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </motion.button>
              <motion.button
                id="save-profile-btn"
                type="submit"
                whileTap={{ scale: 0.98 }}
                className="px-6 py-3 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </motion.button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
