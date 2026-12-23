import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Briefcase,
  KeyRound,
  MailCheck,
  ShieldCheck,
} from 'lucide-react';
import {
  formatAllowedDomainsLabel,
  isAllowedInstitutionalEmail,
} from '../config/appConfig';
import { campusApi } from '../services/api';
import type {
  AlumniProfile,
  ConcreteBranch,
  UserProfile,
} from '../types/campus';
import { getInitials } from '../utils/campusHelpers';
import { ModalShell } from './ModalShell';

interface AlumniAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  backendOnline: boolean;
  reason?: string;
  onAlumniAuthenticated: (
    user: UserProfile,
    token?: string,
    alumniProfile?: AlumniProfile
  ) => void;
}

const inputCls =
  'w-full rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none';
const labelCls = 'mb-1 block text-xs font-semibold text-ink-soft';

export function AlumniAuthModal({
  isOpen,
  onClose,
  backendOnline,
  reason,
  onAlumniAuthenticated,
}: AlumniAuthModalProps) {
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('signup');
  const [step, setStep] = useState<'details' | 'otp'>('details');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [branch, setBranch] = useState<ConcreteBranch>('CSE');
  const [graduationYear, setGraduationYear] = useState('2023');
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [workLocation, setWorkLocation] = useState('Bengaluru');
  const [skills, setSkills] = useState('');
  const [bio, setBio] = useState('');

  const [otpCode, setOtpCode] = useState('');
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<'smtp' | 'dev-preview'>('dev-preview');
  const [localFallbackCode, setLocalFallbackCode] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('details');
      setOtpCode('');
      setPreviewCode(null);
      setLocalFallbackCode(null);
      setResendCooldown(0);
      setLoading(false);
      setError('');
    }
  }, [isOpen]);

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

  const sendOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!isAllowedInstitutionalEmail(cleanEmail)) {
      setError(
        `Not applicable — only ${domainsLabel} institutional email IDs are permitted.`
      );
      return;
    }
    if (
      authTab === 'signup' &&
      (!name.trim() || !company.trim() || !jobTitle.trim() || !graduationYear.trim())
    ) {
      setError(
        'Name, current company, job title, and graduation year are required.'
      );
      return;
    }

    setError('');
    setLoading(true);
    try {
      if (backendOnline) {
        const res = await campusApi.requestOtp({
          mode: authTab,
          role: 'alumni',
          name: name.trim(),
          email: cleanEmail,
          branch,
          graduationYear: graduationYear.trim(),
          company: company.trim(),
          jobTitle: jobTitle.trim(),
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
      setError(err instanceof Error ? err.message : 'Failed to send code.');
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
        onAlumniAuthenticated(res.user, res.token, res.alumniProfile);
      } else {
        if (cleanCode !== localFallbackCode) {
          setError('Incorrect verification code. Please check and try again.');
          setLoading(false);
          return;
        }
        const safeName = name.trim() || 'BMSIT Alumni';
        const safeCompany = company.trim() || 'Tech Company';
        const safeRole = jobTitle.trim() || 'Engineer';
        const alumniProfile: AlumniProfile = {
          id: Date.now(),
          name: safeName,
          email: cleanEmail,
          initials: getInitials(safeName),
          branch,
          graduationYear: graduationYear.trim() || '2023',
          company: safeCompany,
          jobTitle: safeRole,
          workLocation: workLocation.trim() || 'Bengaluru',
          bio: bio.trim() || `BMSIT&M ${graduationYear} alumnus working at ${safeCompany}.`,
          skills: skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          verified: true,
        };
        const userObj: UserProfile = {
          name: safeName,
          usn: `ALUMNI-${alumniProfile.graduationYear}`,
          branchLabel: `${branch} · ${alumniProfile.graduationYear} Batch`,
          branch,
          email: cleanEmail,
          initials: alumniProfile.initials,
          role: 'alumni',
          company: safeCompany,
          jobTitle: safeRole,
          graduationYear: alumniProfile.graduationYear,
          workLocation: alumniProfile.workLocation,
          aictePointsEarned: 0,
          sessionsAttended: 0,
          wikiContributions: 0,
          wikiGuidesCreated: 0,
        };
        onAlumniAuthenticated(userObj, undefined, alumniProfile);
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
      title={step === 'otp' ? 'Verify Alumni Email' : 'Alumni Login & Registration'}
      subtitle={`Same 6-digit OTP verification · Allowed: ${domainsLabel}`}
      maxWidthClass="max-w-lg"
    >
      {reason && (
        <div className="mb-3 rounded-2xl border border-pastel-lavender/30 bg-pastel-lavenderBg px-3.5 py-2.5 text-xs font-medium text-pastel-lavender">
          Sign in with your verified Alumni account to continue: <strong>{reason}</strong>
        </div>
      )}

      {step === 'details' ? (
        <>
          <div className="mb-4 grid grid-cols-2 rounded-2xl border border-peach-border bg-peach-soft p-1">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setError('');
              }}
              className={`rounded-xl py-2 text-xs font-semibold transition ${
                authTab === 'login'
                  ? 'bg-ink text-cream shadow-sm'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              Alumni Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setError('');
              }}
              className={`rounded-xl py-2 text-xs font-semibold transition ${
                authTab === 'signup'
                  ? 'bg-ink text-cream shadow-sm'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              Register Alumni
            </button>
          </div>

          <form onSubmit={handleRequestSubmit} className="space-y-3 text-xs">
            {authTab === 'signup' && (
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
                      placeholder="e.g., Rahul Verma"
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
                        value={branch}
                        onChange={(e) => setBranch(e.target.value as ConcreteBranch)}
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
                        Pass-out Year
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
                      placeholder="e.g., Google, Microsoft, Razorpay"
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
                      Skills / Expertise (comma separated)
                    </label>
                    <input
                      id="alumSkills"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="React, Cloud, Referrals"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="alumBio" className={labelCls}>
                    Short Intro (How can students reach out to you?)
                  </label>
                  <textarea
                    id="alumBio"
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Happy to share referrals, review resumes, and discuss system design..."
                    className={inputCls}
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="alumEmail" className={labelCls}>
                BMSIT&amp;M Alumni Email ID
              </label>
              <input
                id="alumEmail"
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
                {loading ? 'Sending code...' : 'Send Verification Code'}
              </span>
            </button>

            <div className="flex items-start gap-2 rounded-xl border border-peach-border bg-peach-soft/80 p-3 text-[11px] text-ink-muted">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
              <span>
                Uses the exact same 6-digit OTP verification as Student login. Registered
                alumni automatically appear in the Alumni Directory and can post job/tech
                event updates.
              </span>
            </div>
          </form>
        </>
      ) : (
        <form onSubmit={handleVerifySubmit} className="space-y-4 text-xs">
          <div className="flex items-center gap-3 rounded-2xl border border-peach-border bg-peach-soft p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-cream">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <div className="font-semibold text-ink">
                {deliveryMode === 'smtp'
                  ? 'Verification code sent to your inbox'
                  : 'Verification code generated (local dev mode)'}
              </div>
              <div className="text-[11px] text-ink-muted">
                {email} · Expires in 10 minutes
              </div>
            </div>
          </div>

          {previewCode && (
            <div className="rounded-2xl border border-pastel-amber/30 bg-pastel-amberBg px-3.5 py-3 text-pastel-amber">
              <div className="mb-1.5 text-[11px] font-semibold text-ink">
                Email not sent yet — add <code>SMTP_USER</code> &amp; <code>SMTP_PASS</code>{' '}
                in <code>.env</code> for real inbox delivery.
              </div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider">
                    Local Dev Test Code
                  </div>
                  <div className="font-mono text-lg font-extrabold tracking-[0.25em] text-ink">
                    {previewCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOtpCode(previewCode)}
                  className="rounded-lg bg-ink px-3 py-1.5 text-[11px] font-semibold text-cream hover:bg-ink-hover"
                >
                  Fill code
                </button>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="alumOtp" className={labelCls}>
              6-Digit Verification Code
            </label>
            <input
              id="alumOtp"
              type="text"
              inputMode="numeric"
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
            <span>{loading ? 'Verifying...' : 'Verify & Enter Alumni Portal'}</span>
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
              Back to details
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
