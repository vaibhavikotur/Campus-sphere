import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Briefcase,
  GraduationCap,
  KeyRound,
  LogOut,
  MailCheck,
} from 'lucide-react';
import {
  formatAllowedDomainsLabel,
  isAllowedInstitutionalEmail,
} from '../config/appConfig';
import { SIGNUP_BRANCH_LABELS } from '../data/sampleData';
import {
  campusApi,
  getLastAuthHint,
  setLastAuthHint,
} from '../services/api';
import type {
  AlumniProfile,
  ConcreteBranch,
  UserProfile,
} from '../types/campus';
import { getInitials, inferBranchFromLabel } from '../utils/campusHelpers';
import { ModalShell } from './ModalShell';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  isVerified: boolean;
  backendOnline?: boolean;
  smtpEnabled?: boolean;
  initialRole?: 'student' | 'alumni';
  reason?: string;
  onAuthenticated: (
    user: UserProfile,
    token?: string,
    alumniProfile?: AlumniProfile
  ) => void;
  onSignOut: () => void;
}

type AuthRole = 'student' | 'alumni';
type AuthTab = 'login' | 'signup';
type AuthStep = 'details' | 'otp';

const inputCls =
  'w-full rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none';
const labelCls = 'mb-1 block text-xs font-semibold text-ink-soft';

export function AuthModal({
  isOpen,
  onClose,
  user,
  isVerified,
  backendOnline = false,
  smtpEnabled = false,
  initialRole,
  reason,
  onAuthenticated,
  onSignOut,
}: AuthModalProps) {
  const [role, setRole] = useState<AuthRole>('student');
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [step, setStep] = useState<AuthStep>('details');

  // Shared
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // Student-only
  const [usn, setUsn] = useState('');
  const [branchLabel, setBranchLabel] = useState<string>(SIGNUP_BRANCH_LABELS[0]);

  // Alumni-only
  const [alumniBranch, setAlumniBranch] = useState<ConcreteBranch>('CSE');
  const [graduationYear, setGraduationYear] = useState('2023');
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [workLocation, setWorkLocation] = useState('Bengaluru');
  const [skills, setSkills] = useState('');
  const [bio, setBio] = useState('');

  // OTP state
  const [otpCode, setOtpCode] = useState('');
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<'smtp' | 'dev-preview'>('dev-preview');
  const [localFallbackCode, setLocalFallbackCode] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  void smtpEnabled;

  useEffect(() => {
    if (!isOpen) return;
    const hint = getLastAuthHint();
    setRole(initialRole ?? (isVerified && user.role === 'alumni' ? 'alumni' : hint.role));
    // Always default to Sign In once a user has previously signed up (or is signed out)
    setAuthTab('login');
    setStep('details');
    setName(isVerified ? user.name : '');
    setUsn(isVerified && user.role !== 'alumni' ? user.usn : '');
    setBranchLabel(isVerified && user.role !== 'alumni' ? user.branchLabel : SIGNUP_BRANCH_LABELS[0]);
    setEmail(isVerified ? user.email : hint.email || '');
    setOtpCode('');
    setPreviewCode(null);
    setLocalFallbackCode(null);
    setResendCooldown(0);
    setLoading(false);
    setError('');
    setNotice('');
  }, [isOpen, isVerified, initialRole, user]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const domainsLabel = formatAllowedDomainsLabel();
  const hasAtAndDomain =
    email.includes('@') && email.slice(email.lastIndexOf('@') + 1).includes('.');
  const isEmailNotApplicable =
    hasAtAndDomain && !isAllowedInstitutionalEmail(email);

  const isAlumni = role === 'alumni';

  const sendOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!isAllowedInstitutionalEmail(cleanEmail)) {
      setError(
        `Not applicable — only ${domainsLabel} institutional email IDs are permitted.`
      );
      return;
    }

    if (authTab === 'signup') {
      if (isAlumni) {
        if (!name.trim() || !company.trim() || !jobTitle.trim() || !graduationYear.trim()) {
          setError('Name, current company, role, and pass-out year are required.');
          return;
        }
      } else if (!name.trim() || !usn.trim()) {
        setError('Full name and VTU USN are required.');
        return;
      }
    }

    setError('');
    setNotice('');
    setLoading(true);
    try {
      if (backendOnline) {
        const res = await campusApi.requestOtp({
          mode: authTab,
          role,
          name: name.trim(),
          usn: usn.trim().toUpperCase(),
          branchLabel,
          branch: isAlumni ? alumniBranch : undefined,
          email: cleanEmail,
          company: company.trim(),
          jobTitle: jobTitle.trim(),
          graduationYear: graduationYear.trim(),
          workLocation: workLocation.trim() || 'Bengaluru',
          skills,
          bio: bio.trim(),
        });
        setDeliveryMode(res.deliveryMode);
        setPreviewCode(res.devPreviewCode ?? null);
        setLocalFallbackCode(null);
      } else {
        const generated = String(Math.floor(100000 + Math.random() * 900000));
        setDeliveryMode('dev-preview');
        setLocalFallbackCode(generated);
        setPreviewCode(generated);
      }
      setOtpCode('');
      setStep('otp');
      setResendCooldown(30);
    } catch (err) {
      const typedErr = err as Error & { status?: number; code?: string };
      // If user tries to sign up with an already-registered email, switch straight to Sign In!
      if (typedErr.code === 'ACCOUNT_EXISTS' || typedErr.status === 409) {
        setAuthTab('login');
        setNotice(typedErr.message || 'Account already registered — please sign in.');
        setError('');
      } else if (typedErr.status === 404 && authTab === 'login') {
        setAuthTab('signup');
        setNotice(
          isAlumni
            ? 'New alumni email — fill in your details below to register first.'
            : 'New student email — fill in your name and USN below to register first.'
        );
        setError('');
      } else {
        setError(typedErr.message || 'Could not send verification code.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendOtp();
  };

  const handleVerifySubmit = async (event: FormEvent) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = otpCode.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setError('Enter the 6-digit verification code.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      if (backendOnline) {
        const res = await campusApi.verifyOtp({ email: cleanEmail, code: cleanCode });
        const verifiedRole: AuthRole = res.user.role === 'alumni' ? 'alumni' : 'student';
        setLastAuthHint(cleanEmail, verifiedRole);
        onAuthenticated(res.user, res.token, res.alumniProfile);
      } else {
        if (cleanCode !== localFallbackCode) {
          setError('Incorrect verification code. Please check and try again.');
          setLoading(false);
          return;
        }
        setLastAuthHint(cleanEmail, role);
        if (isAlumni) {
          const safeName = name.trim() || 'BMSIT Alumni';
          const safeCompany = company.trim() || 'Tech Company';
          const safeTitle = jobTitle.trim() || 'Engineer';
          const alumniProfile: AlumniProfile = {
            id: Date.now(),
            name: safeName,
            email: cleanEmail,
            initials: getInitials(safeName),
            branch: alumniBranch,
            graduationYear: graduationYear.trim() || '2023',
            company: safeCompany,
            jobTitle: safeTitle,
            workLocation: workLocation.trim() || 'Bengaluru',
            bio: bio.trim() || `BMSIT&M ${graduationYear} alumnus at ${safeCompany}.`,
            skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
            verified: true,
          };
          onAuthenticated(
            {
              name: safeName,
              usn: `ALUMNI-${alumniProfile.graduationYear}`,
              branchLabel: `${alumniBranch} · ${alumniProfile.graduationYear} Batch`,
              branch: alumniBranch,
              email: cleanEmail,
              initials: alumniProfile.initials,
              role: 'alumni',
              company: safeCompany,
              jobTitle: safeTitle,
              graduationYear: alumniProfile.graduationYear,
              workLocation: alumniProfile.workLocation,
              aictePointsEarned: 0,
              sessionsAttended: 0,
              wikiContributions: 0,
              wikiGuidesCreated: 0,
            },
            undefined,
            alumniProfile
          );
        } else {
          const safeName = authTab === 'signup' ? name.trim() : user.name;
          const safeUsn = authTab === 'signup' ? usn.trim().toUpperCase() : user.usn;
          const safeBranchLabel = authTab === 'signup' ? branchLabel : user.branchLabel;
          onAuthenticated({
            ...user,
            name: safeName,
            usn: safeUsn,
            branchLabel: safeBranchLabel,
            branch: inferBranchFromLabel(safeBranchLabel),
            email: cleanEmail,
            initials: getInitials(safeName),
            role: 'student',
          });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={
        step === 'otp'
          ? `Verify ${isAlumni ? 'Alumni' : 'Student'} Email`
          : isVerified
            ? 'Account & Verification'
            : 'CampuSphere Login'
      }
      subtitle={`BMSIT&M · Only ${domainsLabel} email IDs are permitted`}
      maxWidthClass="max-w-lg"
    >
      {reason && !isVerified && (
        <div className="mb-3 rounded-2xl border border-pastel-lavender/30 bg-pastel-lavenderBg px-3.5 py-2 text-xs font-medium text-pastel-lavender">
          Sign in to continue: <strong>{reason}</strong>
        </div>
      )}

      {isVerified && step === 'details' && (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-pastel-mint/30 bg-pastel-mintBg px-3.5 py-2.5 text-xs text-pastel-mint">
          <div>
            <div className="font-bold">
              Signed in as {user.name} ({user.role === 'alumni' ? 'Alumni' : 'Student'})
            </div>
            <div className="text-[11px] opacity-90">
              {user.email}
              {user.role === 'alumni' && user.company
                ? ` · ${user.jobTitle} @ ${user.company}`
                : ` · ${user.usn}`}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onSignOut();
              onClose();
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-ink px-3 py-1.5 text-[11px] font-semibold text-cream hover:bg-ink-hover"
          >
            <LogOut className="h-3 w-3" />
            Sign Out
          </button>
        </div>
      )}

      {step === 'details' ? (
        <>
          {/* PROMINENT STUDENT vs ALUMNI ROLE SELECTOR */}
          <div className="mb-3">
            <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
              1. Choose Account Type
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setRole('student');
                  setError('');
                  setNotice('');
                }}
                className={`flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-bold transition ${
                  role === 'student'
                    ? 'border-ink bg-ink text-cream shadow-sm'
                    : 'border-peach-border bg-peach-soft text-ink-soft hover:border-ink/40 hover:text-ink'
                }`}
              >
                <GraduationCap className="h-4 w-4" />
                Student Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('alumni');
                  setError('');
                  setNotice('');
                }}
                className={`flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-bold transition ${
                  role === 'alumni'
                    ? 'border-ink bg-ink text-cream shadow-sm'
                    : 'border-peach-border bg-peach-soft text-ink-soft hover:border-ink/40 hover:text-ink'
                }`}
              >
                <Briefcase className="h-4 w-4" />
                Alumni Login
              </button>
            </div>
          </div>

          {/* SIGN IN vs NEW ACCOUNT TABS */}
          <div className="mb-4 grid grid-cols-2 rounded-xl border border-peach-border bg-peach-soft p-1">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setError('');
                setNotice('');
              }}
              className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                authTab === 'login'
                  ? 'bg-cream text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Sign In (Existing)
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setError('');
                setNotice('');
              }}
              className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                authTab === 'signup'
                  ? 'bg-cream text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {isAlumni ? 'Register Alumni' : 'New Student Account'}
            </button>
          </div>

          {notice && (
            <div className="mb-3 rounded-xl bg-pastel-lavenderBg px-3 py-2 text-xs font-medium text-pastel-lavender">
              {notice}
            </div>
          )}

          <form onSubmit={handleRequestSubmit} className="space-y-3 text-xs">
            {authTab === 'signup' && !isAlumni && (
              <>
                <div>
                  <label htmlFor="studName" className={labelCls}>
                    Full Name
                  </label>
                  <input
                    id="studName"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Sachi Shetty"
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="studUsn" className={labelCls}>
                      VTU USN
                    </label>
                    <input
                      id="studUsn"
                      required
                      value={usn}
                      onChange={(e) => setUsn(e.target.value.toUpperCase())}
                      placeholder="1TD25CS253"
                      className={`${inputCls} uppercase`}
                    />
                  </div>
                  <div>
                    <label htmlFor="studBranch" className={labelCls}>
                      Branch &amp; Sem
                    </label>
                    <select
                      id="studBranch"
                      value={branchLabel}
                      onChange={(e) => setBranchLabel(e.target.value)}
                      className={inputCls}
                    >
                      {SIGNUP_BRANCH_LABELS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            {authTab === 'signup' && isAlumni && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="alumName" className={labelCls}>
                      Full Name
                    </label>
                    <input
                      id="alumName"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Priya Menon"
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="alumBranch" className={labelCls}>
                        Branch
                      </label>
                      <select
                        id="alumBranch"
                        value={alumniBranch}
                        onChange={(e) =>
                          setAlumniBranch(e.target.value as ConcreteBranch)
                        }
                        className={inputCls}
                      >
                        <option value="CSE">CSE</option>
                        <option value="ISE">ISE</option>
                        <option value="AIML">AIML</option>
                        <option value="ECE">ECE</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="alumYear" className={labelCls}>
                        Batch Year
                      </label>
                      <input
                        id="alumYear"
                        required
                        value={graduationYear}
                        onChange={(e) =>
                          setGraduationYear(e.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="2023"
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="alumCompany" className={labelCls}>
                      Currently Working At
                    </label>
                    <input
                      id="alumCompany"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g., Microsoft, Razorpay"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="alumTitle" className={labelCls}>
                      Role / Designation
                    </label>
                    <input
                      id="alumTitle"
                      required
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="e.g., Software Engineer"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="alumLoc" className={labelCls}>
                      Work Location
                    </label>
                    <input
                      id="alumLoc"
                      value={workLocation}
                      onChange={(e) => setWorkLocation(e.target.value)}
                      placeholder="Bengaluru / Remote"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="alumSkills" className={labelCls}>
                      Skills (comma separated)
                    </label>
                    <input
                      id="alumSkills"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="Cloud, Referrals, DSA"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="alumBio" className={labelCls}>
                    Short Intro
                  </label>
                  <textarea
                    id="alumBio"
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="How can students reach out to you?"
                    className={inputCls}
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="unifiedEmail" className={labelCls}>
                {isAlumni ? 'BMSIT&M Alumni Email ID' : 'Institutional Email ID'}
              </label>
              <input
                id="unifiedEmail"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="name@bmsit.in"
                className={`w-full rounded-xl border bg-cream-pure px-3.5 py-2.5 text-sm text-ink focus:outline-none ${
                  isEmailNotApplicable
                    ? 'border-pastel-coral focus:border-pastel-coral'
                    : 'border-peach-border focus:border-ink'
                }`}
              />
              {isEmailNotApplicable && !error && (
                <p
                  role="alert"
                  className="mt-1.5 rounded-lg bg-pastel-coralBg px-2.5 py-1.5 text-[11px] font-semibold text-pastel-coral"
                >
                  Not applicable — only {domainsLabel} institutional email IDs are permitted.
                </p>
              )}
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-pastel-coral">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || isEmailNotApplicable}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-2.5 text-sm font-semibold text-cream transition hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MailCheck className="h-4 w-4" />
              <span>
                {loading
                  ? 'Sending verification code...'
                  : 'Send Verification Code'}
              </span>
            </button>
          </form>
        </>
      ) : (
        <form onSubmit={handleVerifySubmit} className="space-y-4 text-xs">
          <div className="rounded-2xl border border-peach-border bg-peach-soft p-3.5 text-ink-soft">
            <div className="font-semibold text-ink">
              {deliveryMode === 'smtp'
                ? 'Verification code sent to your inbox!'
                : 'Verification code generated (local dev mode)'}
            </div>
            <div className="mt-0.5 text-[11px]">
              {isAlumni ? 'Alumni' : 'Student'} · <strong className="text-ink">{email}</strong> ·
              Expires in 10 min
            </div>
          </div>

          {previewCode && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-peach-border bg-peach-soft px-4 py-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Your Verification Code
                </div>
                <div className="font-mono text-xl font-extrabold tracking-[0.25em] text-ink">
                  {previewCode}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOtpCode(previewCode)}
                className="rounded-lg bg-ink px-3.5 py-1.5 text-[11px] font-semibold text-cream hover:bg-ink-hover"
              >
                Fill code
              </button>
            </div>
          )}

          <div>
            <label htmlFor="unifiedOtp" className={labelCls}>
              6-Digit Verification Code
            </label>
            <input
              id="unifiedOtp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              autoFocus
              value={otpCode}
              onChange={(e) => {
                setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (error) setError('');
              }}
              placeholder="000000"
              className="w-full rounded-xl border border-peach-border bg-cream-pure px-4 py-3 text-center font-mono text-xl font-bold tracking-[0.35em] text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-pastel-coral">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || otpCode.length !== 6}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-2.5 text-sm font-semibold text-cream transition hover:bg-ink-hover disabled:opacity-50"
          >
            <KeyRound className="h-4 w-4" />
            <span>
              {loading
                ? 'Verifying...'
                : authTab === 'signup'
                  ? 'Verify & Create Account'
                  : 'Verify & Sign In'}
            </span>
          </button>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                setStep('details');
                setError('');
              }}
              className="inline-flex items-center gap-1 font-semibold text-ink-soft hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              disabled={resendCooldown > 0 || loading}
              onClick={() => void sendOtp()}
              className="font-semibold text-peach-deep hover:underline disabled:text-ink-subtle disabled:no-underline"
            >
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}
