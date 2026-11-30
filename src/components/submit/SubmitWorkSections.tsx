import { useState, useEffect, type ChangeEvent, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, Upload } from 'lucide-react'
import { PillButton } from '@/components/ui/PillButton'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { fetchCastingCalls, fetchInternships } from '@/lib/publicApi'
import type { CastingCall, Internship } from '@/data/home'

type SubmitMode = 'script' | 'project' | 'casting' | 'internship'

export const GENRE_OPTIONS = [
  'COMEDY',
  'THRILLER',
  'ROMANCE',
  'HISTORY',
  'SCI-FI',
  'HORROR',
  'ACTION',
  'SUPERNATURAL',
  'OTHER',
] as const

export function GenreDropdown({
  value,
  onChange,
  required = true,
}: {
  value: string
  onChange: (val: string) => void
  required?: boolean
}) {
  const isCustom = Boolean(
    value &&
      !GENRE_OPTIONS.filter((g) => g !== 'OTHER').includes(value as any) &&
      (value.startsWith('OTHER: ') || !GENRE_OPTIONS.includes(value as any)),
  )
  const selectedBase = isCustom
    ? 'OTHER'
    : GENRE_OPTIONS.includes(value as any)
      ? value
      : value
        ? 'OTHER'
        : ''
  const [customText, setCustomText] = useState(
    isCustom ? value.replace(/^OTHER:\s*/i, '') : '',
  )

  const handleSelect = (sel: string) => {
    if (sel === 'OTHER') {
      onChange(customText ? `OTHER: ${customText}` : 'OTHER')
    } else {
      onChange(sel)
    }
  }

  const handleCustomChange = (text: string) => {
    setCustomText(text)
    onChange(text.trim() ? `OTHER: ${text.trim()}` : 'OTHER')
  }

  return (
    <div className="space-y-2">
      <div className="relative mt-2">
        <select
          required={required}
          value={selectedBase}
          onChange={(e) => handleSelect(e.target.value)}
          className={`${fieldClassName} mt-0 appearance-none pr-10`}
        >
          <option value="" disabled className="bg-kc-black text-kc-subtle">
            Select Genre
          </option>
          {GENRE_OPTIONS.map((g) => (
            <option key={g} value={g} className="bg-kc-black">
              {g}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
      </div>
      {selectedBase === 'OTHER' && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-200">
          <input
            type="text"
            required={required}
            value={customText}
            onChange={(e) => handleCustomChange(e.target.value)}
            placeholder="Type your custom genre (e.g. Docudrama, Musical) *"
            className={fieldClassName}
          />
        </div>
      )}
    </div>
  )
}

export function MultiSelectLanguages({
  selected,
  onChange,
  required = true,
}: {
  selected: string
  onChange: (val: string) => void
  required?: boolean
}) {
  const currentList = selected
    ? selected
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : []
  const [otherOpen, setOtherOpen] = useState(false)
  const [otherText, setOtherText] = useState('')

  const toggleLanguage = (lang: string) => {
    if (lang === 'Other') {
      setOtherOpen((v) => !v)
      return
    }
    let updated: string[]
    if (currentList.includes(lang)) {
      updated = currentList.filter((l) => l !== lang)
    } else {
      updated = [...currentList, lang]
    }
    onChange(updated.join(', '))
  }

  const addCustomLanguage = () => {
    if (!otherText.trim()) return
    const text = otherText.trim()
    if (!currentList.includes(text)) {
      const updated = [...currentList, text]
      onChange(updated.join(', '))
    }
    setOtherText('')
  }

  const removeLanguage = (lang: string) => {
    const updated = currentList.filter((l) => l !== lang)
    onChange(updated.join(', '))
  }

  return (
    <div className="space-y-2 mt-2">
      <div className="flex flex-wrap items-center gap-2 min-h-[44px] p-2.5 rounded-xl border border-white/25 bg-zinc-950/40">
        {currentList.length === 0 ? (
          <span className="text-xs text-kc-subtle">
            Select one or more languages below {required ? '*' : ''}
          </span>
        ) : (
          currentList.map((lang) => (
            <span
              key={lang}
              className="inline-flex items-center gap-1.5 rounded-full bg-kc-white text-kc-black px-3 py-1 text-xs font-semibold"
            >
              <span>{lang}</span>
              <button
                type="button"
                onClick={() => removeLanguage(lang)}
                className="size-3.5 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-[10px] leading-none"
              >
                ×
              </button>
            </span>
          ))
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 pt-1">
        {LANGUAGES.map((lang) => {
          const isSelected = currentList.includes(lang)
          return (
            <button
              key={lang}
              type="button"
              onClick={() => toggleLanguage(lang)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-kc-red text-white'
                  : 'bg-white/10 text-zinc-300 hover:bg-white/20'
              }`}
            >
              {isSelected ? `✓ ${lang}` : `+ ${lang}`}
            </button>
          )
        })}
      </div>

      {otherOpen && (
        <div className="flex gap-2 pt-1 animate-in fade-in slide-in-from-top-2 duration-200">
          <input
            type="text"
            value={otherText}
            onChange={(e) => setOtherText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addCustomLanguage()
              }
            }}
            placeholder="Type language name and click Add"
            className={`${fieldClassName} mt-0`}
          />
          <button
            type="button"
            onClick={addCustomLanguage}
            className="rounded-xl bg-white/20 hover:bg-white/30 text-white px-4 text-xs font-semibold shrink-0 cursor-pointer"
          >
            Add
          </button>
        </div>
      )}
    </div>
  )
}

const fieldClassName =
  'mt-2 w-full rounded-xl border border-white/25 bg-transparent px-4 py-3 text-sm text-kc-white placeholder:text-kc-subtle outline-none transition-colors focus:border-kc-white'

const sectionHeaderClass =
  'text-sm font-bold text-kc-accent uppercase tracking-wider border-l-4 border-kc-accent pl-3 mt-4 mb-2'

const notice =
  "You'll hear back within 10 business days. If selected, your project moves into production with the team - this isn't just a submission box, it's a path to getting made."

interface StateDistrictData {
  state: string
  districts: string[]
}

function useStatesAndDistricts() {
  const [data, setData] = useState<StateDistrictData[]>([])

  useEffect(() => {
    fetch('/states-and-districts.json')
      .then((res) => res.json())
      .then((json: { states: StateDistrictData[] }) => {
        setData(json.states)
      })
      .catch((err) => console.error('Failed to load states JSON:', err))
  }, [])

  return data
}

const LANGUAGES = ['Tamil', 'English', 'Telugu', 'Malayalam', 'Kannada', 'Hindi', 'Other']

const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

const isValidUrl = (url: string) => {
  if (!url) return true
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(url)
}

const formatPhone = (val: string) => {
  let raw = val
  if (raw.startsWith('+91')) {
    raw = raw.slice(3)
  }
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('91') && digits.length > 10) {
    digits = digits.slice(2)
  }
  digits = digits.slice(0, 10)
  return digits ? `+91 ${digits}` : ''
}

const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>, setter: (v: string) => void) => {
  setter(formatPhone(e.target.value))
}

function Breadcrumbs({ steps, currentStep }: { steps: string[]; currentStep: number }) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-kc-subtle">
        {steps.map((step, idx) => {
          const isActive = idx === currentStep
          const isCompleted = idx < currentStep
          return (
            <div key={step} className="flex items-center gap-2">
              {idx > 0 && <span className="text-zinc-700">➔</span>}
              <span
                className={
                  isActive
                    ? 'text-kc-white border-b-2 border-kc-white pb-0.5 font-bold'
                    : isCompleted
                      ? 'text-kc-accent opacity-90'
                      : 'opacity-40'
                }
              >
                {step}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

async function uploadFile(file: File, fieldname: string): Promise<string> {
  const fd = new FormData()
  fd.append(fieldname, file)
  const data = await api<{ url: string }>('/api/submissions/upload', {
    method: 'POST',
    body: fd,
  })
  return data.url
}

function ModeToggle({
  mode,
  onChange,
}: {
  mode: SubmitMode
  onChange: (mode: SubmitMode) => void
}) {
  return (
    <div
      className="mx-auto flex w-full max-w-lg rounded-full border border-white/30 p-1"
      role="tablist"
      aria-label="Submission type"
    >
      {(
        [
          { id: 'script', label: 'Script' },
          { id: 'project', label: 'Project/Film' },
          { id: 'casting', label: 'Casting Call' },
          { id: 'internship', label: 'Internship' },
        ] as const
      ).map((option) => {
        const active = mode === option.id
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.id)}
            className={`flex-1 rounded-full px-2 sm:px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
              active
                ? 'bg-kc-white text-kc-black'
                : 'bg-transparent text-kc-white hover:bg-white/5'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

function ScriptForm() {
  const statesData = useStatesAndDistricts()
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Step 1: About You
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('')
  const [yourRole, setYourRole] = useState('')
  const [portfolio, setPortfolio] = useState('')
  const [instagram, setInstagram] = useState('')

  // Step 2: About Your Script
  const [title, setTitle] = useState('')
  const [genre, setGenre] = useState('')
  const [language, setLanguage] = useState('')
  const [logline, setLogline] = useState('')
  const [synopsis, setSynopsis] = useState('')
  const [runtime, setRuntime] = useState('')
  const [scriptStatus, setScriptStatus] = useState('')

  // Step 3: Upload Your Work
  const [scriptUrl, setScriptUrl] = useState('')
  const [scriptName, setScriptName] = useState('')
  const [additionalMaterialUrl, setAdditionalMaterialUrl] = useState('')
  const [additionalMaterialName, setAdditionalMaterialName] = useState('')
  const [pitchVideoUrl, setPitchVideoUrl] = useState('')

  // Step 4: Tell Us A Little More
  const [notes, setNotes] = useState('')

  // Step 5: Declaration
  const [confirm1, setConfirm1] = useState(false)
  const [confirm2, setConfirm2] = useState(false)

  const steps = ['About You', 'About Script', 'Upload Work', 'More Info', 'Declaration']

  const uploadScriptFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const url = await uploadFile(file, 'script')
      setScriptUrl(url)
      setScriptName(file.name)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const uploadAdditionalFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const url = await uploadFile(file, 'file')
      setAdditionalMaterialUrl(url)
      setAdditionalMaterialName(file.name)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const nextStep = () => {
    setError('')
    if (step === 0) {
      if (!fullName.trim() || !email.trim() || !selectedState || !selectedDistrict || !yourRole) {
        setError('Please fill in all required fields.')
        return
      }
      if (!isValidEmail(email)) {
        setError('Please enter a valid email address.')
        return
      }
      if (phone && phone.replace(/\D/g, '').length !== 12) {
        setError('Phone number must have exactly 10 digits after +91.')
        return
      }
      if (!isValidUrl(portfolio) || !isValidUrl(instagram)) {
        setError('Please enter valid URL links (starting with http:// or https://).')
        return
      }
    } else if (step === 1) {
      if (!title.trim() || !genre.trim() || !language || !logline.trim() || !synopsis.trim() || !scriptStatus) {
        setError('Please fill in all required fields.')
        return
      }
    } else if (step === 2) {
      if (!scriptUrl) {
        setError('Please upload your script.')
        return
      }
      if (!isValidUrl(pitchVideoUrl)) {
        setError('Please enter a valid Pitch Video URL.')
        return
      }
    }
    setStep((s) => s + 1)
  }

  const prevStep = () => {
    setError('')
    setStep((s) => s - 1)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!confirm1 || !confirm2) {
      setError('Please accept the terms and declare accuracy.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await api('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'SCRIPT',
          title,
          genre,
          synopsis,
          logline,
          scriptUrl,
          additionalDetails: JSON.stringify({
            fullName,
            email,
            phone,
            state: selectedState,
            district: selectedDistrict,
            yourRole,
            portfolio,
            instagram,
            language,
            runtime,
            scriptStatus,
            additionalMaterialUrl,
            additionalMaterialName,
            pitchVideoUrl,
            notes,
          }),
        }),
      })
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setBusy(false)
    }
  }

  if (submitted) {
    return (
      <div className="mt-10 rounded-2xl border border-white/10 p-6 text-center space-y-4">
        <h3 className="font-display text-2xl font-bold text-kc-white uppercase">We’ve got your story.</h3>
        <p className="text-sm text-kc-muted max-w-md mx-auto">
          Thank you for submitting your script to Kadhai Club. Our team will review your submission and get back to you within the stated review period. Submission received successfully.
        </p>
        <div className="pt-2">
          <PillButton
            variant="solid"
            onClick={() => {
              setStep(0)
              setSubmitted(false)
              setFullName('')
              setEmail('')
              setPhone('')
              setSelectedState('')
              setSelectedDistrict('')
              setYourRole('')
              setPortfolio('')
              setInstagram('')
              setTitle('')
              setGenre('')
              setLanguage('')
              setLogline('')
              setSynopsis('')
              setRuntime('')
              setScriptStatus('')
              setScriptUrl('')
              setScriptName('')
              setAdditionalMaterialUrl('')
              setAdditionalMaterialName('')
              setPitchVideoUrl('')
              setNotes('')
              setConfirm1(false)
              setConfirm2(false)
            }}
          >
            Submit Another Script
          </PillButton>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-10">
      <Breadcrumbs steps={steps} currentStep={step} />
      <form onSubmit={handleSubmit} className="space-y-6">
        {step === 0 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 1 — About You</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Full Name *</span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Email Address *</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className={fieldClassName}
              />
              {email && !isValidEmail(email) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid email address (e.g. name@domain.com).</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Phone Number</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => handlePhoneChange(e, setPhone)}
                placeholder="+91 10-digit number"
                className={fieldClassName}
              />
              {phone && phone.replace(/\D/g, '').length !== 12 && (
                <p className="mt-1.5 text-xs text-kc-accent">Phone number must be exactly 10 digits after +91.</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">State *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={selectedState}
                  onChange={(e) => {
                    setSelectedState(e.target.value)
                    setSelectedDistrict('')
                  }}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select State</option>
                  {statesData.map((item) => (
                    <option key={item.state} value={item.state} className="bg-kc-black">{item.state}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            {selectedState && (
              <label className="block animate-in fade-in slide-in-from-top-2 duration-200">
                <span className="text-sm font-medium text-kc-white">District *</span>
                <div className="relative mt-2">
                  <select
                    required
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className={`${fieldClassName} mt-0 appearance-none pr-10`}
                  >
                    <option value="" disabled className="bg-kc-black text-kc-subtle">Select District</option>
                    {(statesData.find((item) => item.state === selectedState)?.districts || []).map((dist) => (
                      <option key={dist} value={dist} className="bg-kc-black">{dist}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
                </div>
              </label>
            )}
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Your Role *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={yourRole}
                  onChange={(e) => setYourRole(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select one</option>
                  <option value="Writer" className="bg-kc-black">Writer</option>
                  <option value="Director" className="bg-kc-black">Director</option>
                  <option value="Writer-Director" className="bg-kc-black">Writer-Director</option>
                  <option value="Producer" className="bg-kc-black">Producer</option>
                  <option value="Other" className="bg-kc-black">Other</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Portfolio / Website</span>
              <input
                type="url"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                placeholder="https://yourportfolio.com"
                className={fieldClassName}
              />
              {portfolio && !isValidUrl(portfolio) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Instagram / Social Media</span>
              <input
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/yourprofile"
                className={fieldClassName}
              />
              {instagram && !isValidUrl(instagram) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 2 — About Your Script</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Script Title *</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What’s the title of your script?"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Genre *</span>
              <GenreDropdown value={genre} onChange={setGenre} />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Language *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select Language</option>
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang} className="bg-kc-black">{lang}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Logline *</span>
              <span className="mt-1 block text-xs text-kc-subtle">Tell us what your story is about in one or two compelling sentences.</span>
              <textarea
                required
                rows={2}
                value={logline}
                onChange={(e) => setLogline(e.target.value)}
                placeholder="Give us the story in a nutshell…"
                className={`${fieldClassName} resize-y min-h-[64px]`}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Synopsis *</span>
              <span className="mt-1 block text-xs text-kc-subtle">Give us a brief overview of your story, its characters and its central conflict.</span>
              <textarea
                required
                rows={4}
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="Tell us about your story…"
                className={`${fieldClassName} resize-y min-h-[112px]`}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Approximate Runtime / Length</span>
              <input
                type="text"
                value={runtime}
                onChange={(e) => setRuntime(e.target.value)}
                placeholder="e.g. 15 minutes / 120 pages"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Script Status *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={scriptStatus}
                  onChange={(e) => setScriptStatus(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select one</option>
                  <option value="Completed" className="bg-kc-black">Completed</option>
                  <option value="In Progress" className="bg-kc-black">In Progress</option>
                  <option value="In Development" className="bg-kc-black">In Development</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 3 — Upload Your Work</h4>
            <div>
              <span className="text-sm font-medium text-kc-white">Upload Your Script *</span>
              <span className="mt-1 block text-xs text-kc-subtle">Please upload your script as a PDF. Accepted format: PDF</span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="sr-only"
                id="script-file-input"
                onChange={uploadScriptFile}
              />
              <label
                htmlFor="script-file-input"
                className="mt-2 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-[2rem] border border-white/25 px-4 py-8 text-center transition-colors hover:border-kc-white"
              >
                <Upload className="size-7 text-kc-white" strokeWidth={1.5} />
                <span className="mt-3 text-sm font-medium text-kc-white">
                  {scriptName || 'Attach Your Script'}
                </span>
                <span className="mt-1 text-xs text-kc-subtle">PDF format (4 MB Max)</span>
              </label>
            </div>

            <div>
              <span className="text-sm font-medium text-kc-white">Additional Material</span>
              <span className="mt-1 block text-xs text-kc-subtle">Have a pitch deck, treatment or other supporting material? You can add it here.</span>
              <input
                type="file"
                className="sr-only"
                id="additional-file-input"
                onChange={uploadAdditionalFile}
              />
              <label
                htmlFor="additional-file-input"
                className="mt-2 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-[2rem] border border-white/25 px-4 py-8 text-center transition-colors hover:border-kc-white"
              >
                <Upload className="size-7 text-kc-white" strokeWidth={1.5} />
                <span className="mt-3 text-sm font-medium text-kc-white">
                  {additionalMaterialName || 'Attach Supporting Material'}
                </span>
                <span className="mt-1 text-xs text-kc-subtle">Any format (4 MB Max)</span>
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-kc-white">Trailer / Pitch Video</span>
              <input
                type="url"
                value={pitchVideoUrl}
                onChange={(e) => setPitchVideoUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className={fieldClassName}
              />
              {pitchVideoUrl && !isValidUrl(pitchVideoUrl) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 4 — Tell Us A Little More</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Anything else you’d like us to know?</span>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional — share anything else that could help us understand your project."
                className={`${fieldClassName} resize-y min-h-[112px]`}
              />
            </label>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Declaration</h4>
            <div className="space-y-3 rounded-2xl border border-white/10 p-4">
              <label className="flex items-start gap-2.5 text-sm text-kc-white cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirm1}
                  onChange={(e) => setConfirm1(e.target.checked)}
                  className="mt-1 shrink-0"
                />
                <span>I confirm that I have the right to submit this work and that the information provided is accurate. *</span>
              </label>
              <label className="flex items-start gap-2.5 text-sm text-kc-white cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirm2}
                  onChange={(e) => setConfirm2(e.target.checked)}
                  className="mt-1 shrink-0"
                />
                <span>I agree to Kadhai Club’s submission terms. *</span>
              </label>
            </div>
          </div>
        )}

        {error && (
          <p className="text-center text-sm text-kc-accent" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          {step > 0 && (
            <PillButton type="button" variant="outline" onClick={prevStep} className="flex-1 py-3" disabled={busy}>
              Back
            </PillButton>
          )}
          {step < steps.length - 1 ? (
            <PillButton type="button" variant="solid" onClick={nextStep} className="flex-1 py-3" disabled={busy}>
              {busy ? 'Uploading...' : 'Next'}
            </PillButton>
          ) : (
            <PillButton type="submit" variant="solid" className="flex-1 py-3" disabled={busy || !confirm1 || !confirm2}>
              {busy ? 'Submitting…' : 'Submit Your Script'}
            </PillButton>
          )}
        </div>
      </form>
    </div>
  )
}

function ProjectForm() {
  const statesData = useStatesAndDistricts()
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Step 1: About You
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('')
  const [yourRole, setYourRole] = useState('')
  const [portfolio, setPortfolio] = useState('')
  const [instagram, setInstagram] = useState('')

  // Step 2: About Your Project
  const [title, setTitle] = useState('')
  const [format, setFormat] = useState('')
  const [genre, setGenre] = useState('')
  const [language, setLanguage] = useState('')
  const [logline, setLogline] = useState('')
  const [synopsis, setSynopsis] = useState('')
  const [projectStatus, setProjectStatus] = useState('')
  const [runtime, setRuntime] = useState('')

  // Step 3: Show Us Your Project
  const [projectLink, setProjectLink] = useState('')
  const [trailerLink, setTrailerLink] = useState('')
  const [supportingMaterialUrl, setSupportingMaterialUrl] = useState('')
  const [supportingMaterialName, setSupportingMaterialName] = useState('')

  // Step 4: Credits
  const [director, setDirector] = useState('')
  const [writer, setWriter] = useState('')
  const [producer, setProducer] = useState('')
  const [productionCompany, setProductionCompany] = useState('')
  const [mainCast, setMainCast] = useState('')
  const [otherCredits, setOtherCredits] = useState('')

  // Step 5: Your Project & Kadhai Club
  const [lookingFor, setLookingFor] = useState('')
  const [notes, setNotes] = useState('')

  // Step 6: Declaration
  const [confirm1, setConfirm1] = useState(false)
  const [confirm2, setConfirm2] = useState(false)
  const [confirm3, setConfirm3] = useState(false)

  const steps = ['About You', 'About Project', 'Show Us', 'Credits', 'Kadhai Club', 'Declaration']

  const uploadSupportingFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const url = await uploadFile(file, 'file')
      setSupportingMaterialUrl(url)
      setSupportingMaterialName(file.name)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const nextStep = () => {
    setError('')
    if (step === 0) {
      if (!fullName.trim() || !email.trim() || !selectedState || !selectedDistrict || !yourRole) {
        setError('Please fill in all required fields.')
        return
      }
      if (!isValidEmail(email)) {
        setError('Please enter a valid email address.')
        return
      }
      if (phone && phone.replace(/\D/g, '').length !== 12) {
        setError('Phone number must have exactly 10 digits after +91.')
        return
      }
      if (!isValidUrl(portfolio) || !isValidUrl(instagram)) {
        setError('Please enter valid URL links (starting with http:// or https://).')
        return
      }
    } else if (step === 1) {
      if (!title.trim() || !format || !genre.trim() || !language || !logline.trim() || !projectStatus) {
        setError('Please fill in all required fields.')
        return
      }
    } else if (step === 2) {
      if (!projectLink.trim()) {
        setError('Please provide your project link.')
        return
      }
      if (!isValidUrl(projectLink) || !isValidUrl(trailerLink)) {
        setError('Please enter valid URL links.')
        return
      }
    } else if (step === 3) {
      if (!director.trim() || !writer.trim()) {
        setError('Please specify both Director and Writer.')
        return
      }
    }
    setStep((s) => s + 1)
  }

  const prevStep = () => {
    setError('')
    setStep((s) => s - 1)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!confirm1 || !confirm2 || !confirm3) {
      setError('Please accept all the terms and declarations.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await api('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'PROJECT',
          title,
          genre,
          logline,
          projectRole: yourRole,
          videoUrl: projectLink,
          additionalDetails: JSON.stringify({
            fullName,
            email,
            phone,
            state: selectedState,
            district: selectedDistrict,
            portfolio,
            instagram,
            format,
            language,
            synopsis,
            projectStatus,
            runtime,
            trailerLink,
            supportingMaterialUrl,
            supportingMaterialName,
            director,
            writer,
            producer,
            productionCompany,
            mainCast,
            otherCredits,
            lookingFor,
            notes,
          }),
        }),
      })
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setBusy(false)
    }
  }

  if (submitted) {
    return (
      <div className="mt-10 rounded-2xl border border-white/10 p-6 text-center space-y-4">
        <h3 className="font-display text-2xl font-bold text-kc-white uppercase">Project received.</h3>
        <p className="text-sm text-kc-muted max-w-md mx-auto">
          Thanks for sharing your work with Kadhai Club. Our team will review your submission and get back to you within the stated review period. Submission received successfully.
        </p>
        <div className="pt-2">
          <PillButton
            variant="solid"
            onClick={() => {
              setStep(0)
              setSubmitted(false)
              setFullName('')
              setEmail('')
              setPhone('')
              setSelectedState('')
              setSelectedDistrict('')
              setYourRole('')
              setPortfolio('')
              setInstagram('')
              setTitle('')
              setFormat('')
              setGenre('')
              setLanguage('')
              setLogline('')
              setSynopsis('')
              setProjectStatus('')
              setRuntime('')
              setProjectLink('')
              setTrailerLink('')
              setSupportingMaterialUrl('')
              setSupportingMaterialName('')
              setDirector('')
              setWriter('')
              setProducer('')
              setProductionCompany('')
              setMainCast('')
              setOtherCredits('')
              setLookingFor('')
              setNotes('')
              setConfirm1(false)
              setConfirm2(false)
              setConfirm3(false)
            }}
          >
            Submit Another Project
          </PillButton>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-10">
      <Breadcrumbs steps={steps} currentStep={step} />
      <form onSubmit={handleSubmit} className="space-y-6">
        {step === 0 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 1 — About You</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Full Name *</span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Email Address *</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className={fieldClassName}
              />
              {email && !isValidEmail(email) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid email address (e.g. name@domain.com).</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Phone Number</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => handlePhoneChange(e, setPhone)}
                placeholder="+91 10-digit number"
                className={fieldClassName}
              />
              {phone && phone.replace(/\D/g, '').length !== 12 && (
                <p className="mt-1.5 text-xs text-kc-accent">Phone number must be exactly 10 digits after +91.</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">State *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={selectedState}
                  onChange={(e) => {
                    setSelectedState(e.target.value)
                    setSelectedDistrict('')
                  }}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select State</option>
                  {statesData.map((item) => (
                    <option key={item.state} value={item.state} className="bg-kc-black">{item.state}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            {selectedState && (
              <label className="block animate-in fade-in slide-in-from-top-2 duration-200">
                <span className="text-sm font-medium text-kc-white">District *</span>
                <div className="relative mt-2">
                  <select
                    required
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className={`${fieldClassName} mt-0 appearance-none pr-10`}
                  >
                    <option value="" disabled className="bg-kc-black text-kc-subtle">Select District</option>
                    {(statesData.find((item) => item.state === selectedState)?.districts || []).map((dist) => (
                      <option key={dist} value={dist} className="bg-kc-black">{dist}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
                </div>
              </label>
            )}
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Your Role *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={yourRole}
                  onChange={(e) => setYourRole(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select one</option>
                  <option value="Director" className="bg-kc-black">Director</option>
                  <option value="Writer" className="bg-kc-black">Writer</option>
                  <option value="Producer" className="bg-kc-black">Producer</option>
                  <option value="Actor" className="bg-kc-black">Actor</option>
                  <option value="Cinematographer" className="bg-kc-black">Cinematographer</option>
                  <option value="Editor" className="bg-kc-black">Editor</option>
                  <option value="Production Designer" className="bg-kc-black">Production Designer</option>
                  <option value="Other" className="bg-kc-black">Other</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Portfolio / Website</span>
              <input
                type="url"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                placeholder="https://yourportfolio.com"
                className={fieldClassName}
              />
              {portfolio && !isValidUrl(portfolio) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Instagram / Social Media</span>
              <input
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/yourprofile"
                className={fieldClassName}
              />
              {instagram && !isValidUrl(instagram) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 2 — About Your Project</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Project / Film Title *</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What’s the name of your project?"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Format *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select one</option>
                  <option value="Short Film" className="bg-kc-black">Short Film</option>
                  <option value="Feature Film" className="bg-kc-black">Feature Film</option>
                  <option value="Web Series" className="bg-kc-black">Web Series</option>
                  <option value="Series" className="bg-kc-black">Series</option>
                  <option value="Short-form / Digital" className="bg-kc-black">Short-form / Digital</option>
                  <option value="Other" className="bg-kc-black">Other</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Genre *</span>
              <GenreDropdown value={genre} onChange={setGenre} />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Language *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select Language</option>
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang} className="bg-kc-black">{lang}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Logline *</span>
              <span className="mt-1 block text-xs text-kc-subtle">Give us the story in one or two compelling sentences.</span>
              <textarea
                required
                rows={2}
                value={logline}
                onChange={(e) => setLogline(e.target.value)}
                placeholder="What’s your project about?"
                className={`${fieldClassName} resize-y min-h-[64px]`}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Synopsis</span>
              <span className="mt-1 block text-xs text-kc-subtle">Give us a brief overview of the project.</span>
              <textarea
                rows={3}
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="Tell us more about the story…"
                className={`${fieldClassName} resize-y min-h-[96px]`}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Project Status *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={projectStatus}
                  onChange={(e) => setProjectStatus(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select one</option>
                  <option value="Concept" className="bg-kc-black">Concept</option>
                  <option value="In Development" className="bg-kc-black">In Development</option>
                  <option value="Pre-production" className="bg-kc-black">Pre-production</option>
                  <option value="Production" className="bg-kc-black">Production</option>
                  <option value="Completed" className="bg-kc-black">Completed</option>
                  <option value="Released" className="bg-kc-black">Released</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Approximate Runtime</span>
              <input
                type="text"
                value={runtime}
                onChange={(e) => setRuntime(e.target.value)}
                placeholder="e.g. 12 minutes / 2 hours"
                className={fieldClassName}
              />
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 3 — Show Us Your Project</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Project / Film Link *</span>
              <span className="mt-1 block text-xs text-kc-subtle">Share a link where we can watch or view your project.</span>
              <input
                type="url"
                required
                value={projectLink}
                onChange={(e) => setProjectLink(e.target.value)}
                placeholder="https://vimeo.com/..."
                className={fieldClassName}
              />
              {projectLink && !isValidUrl(projectLink) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Trailer Link</span>
              <input
                type="url"
                value={trailerLink}
                onChange={(e) => setTrailerLink(e.target.value)}
                placeholder="https://youtube.com/..."
                className={fieldClassName}
              />
              {trailerLink && !isValidUrl(trailerLink) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
            <div>
              <span className="text-sm font-medium text-kc-white">Pitch Deck / Supporting Material</span>
              <span className="mt-1 block text-xs text-kc-subtle">Upload any material that helps us understand your project.</span>
              <input
                type="file"
                className="sr-only"
                id="deck-file-input"
                onChange={uploadSupportingFile}
              />
              <label
                htmlFor="deck-file-input"
                className="mt-2 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-[2rem] border border-white/25 px-4 py-8 text-center transition-colors hover:border-kc-white"
              >
                <Upload className="size-7 text-kc-white" strokeWidth={1.5} />
                <span className="mt-3 text-sm font-medium text-kc-white">
                  {supportingMaterialName || 'Upload File'}
                </span>
                <span className="mt-1 text-xs text-kc-subtle">PDF or Deck formats (4 MB Max)</span>
              </label>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 4 — Credits</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Director *</span>
              <input
                type="text"
                required
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                placeholder="Name"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Writer *</span>
              <input
                type="text"
                required
                value={writer}
                onChange={(e) => setWriter(e.target.value)}
                placeholder="Name"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Producer</span>
              <input
                type="text"
                value={producer}
                onChange={(e) => setProducer(e.target.value)}
                placeholder="Name"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Production Company</span>
              <input
                type="text"
                value={productionCompany}
                onChange={(e) => setProductionCompany(e.target.value)}
                placeholder="Company name, if applicable"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Main Cast</span>
              <textarea
                rows={2}
                value={mainCast}
                onChange={(e) => setMainCast(e.target.value)}
                placeholder="List the principal cast"
                className={`${fieldClassName} resize-y min-h-[64px]`}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Other Key Credits</span>
              <textarea
                rows={2}
                value={otherCredits}
                onChange={(e) => setOtherCredits(e.target.value)}
                placeholder="Cinematography, editing, music, production design, etc."
                className={`${fieldClassName} resize-y min-h-[64px]`}
              />
            </label>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 5 — Your Project & Kadhai Club</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">What are you looking for through Kadhai Club?</span>
              <textarea
                rows={3}
                value={lookingFor}
                onChange={(e) => setLookingFor(e.target.value)}
                placeholder="Tell us what you’d like to find — collaborators, crew, actors, feedback, distribution, etc."
                className={`${fieldClassName} resize-y min-h-[96px]`}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Anything else you’d like us to know?</span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional — tell us anything else about your project."
                className={`${fieldClassName} resize-y min-h-[96px]`}
              />
            </label>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Declaration</h4>
            <div className="space-y-3 rounded-2xl border border-white/10 p-4">
              <label className="flex items-start gap-2.5 text-sm text-kc-white cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirm1}
                  onChange={(e) => setConfirm1(e.target.checked)}
                  className="mt-1 shrink-0"
                />
                <span>I confirm that I have the necessary rights and permissions to submit this project. *</span>
              </label>
              <label className="flex items-start gap-2.5 text-sm text-kc-white cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirm2}
                  onChange={(e) => setConfirm2(e.target.checked)}
                  className="mt-1 shrink-0"
                />
                <span>I confirm that the information provided is accurate. *</span>
              </label>
              <label className="flex items-start gap-2.5 text-sm text-kc-white cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirm3}
                  onChange={(e) => setConfirm3(e.target.checked)}
                  className="mt-1 shrink-0"
                />
                <span>I agree to Kadhai Club’s submission terms. *</span>
              </label>
            </div>
          </div>
        )}

        {error && (
          <p className="text-center text-sm text-kc-accent" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          {step > 0 && (
            <PillButton type="button" variant="outline" onClick={prevStep} className="flex-1 py-3" disabled={busy}>
              Back
            </PillButton>
          )}
          {step < steps.length - 1 ? (
            <PillButton type="button" variant="solid" onClick={nextStep} className="flex-1 py-3" disabled={busy}>
              {busy ? 'Uploading...' : 'Next'}
            </PillButton>
          ) : (
            <PillButton type="submit" variant="solid" className="flex-1 py-3" disabled={busy || !confirm1 || !confirm2 || !confirm3}>
              {busy ? 'Submitting…' : 'Submit Your Project'}
            </PillButton>
          )}
        </div>
      </form>
    </div>
  )
}

export function CastingSubmitForm({
  initialCallId,
  lockCall,
  initialCall,
}: {
  initialCallId?: string
  lockCall?: boolean
  initialCall?: CastingCall
} = {}) {
  const { user } = useAuth()
  const statesData = useStatesAndDistricts()
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [calls, setCalls] = useState<CastingCall[]>(initialCall ? [initialCall] : [])
  const [selectedCallId, setSelectedCallId] = useState(initialCallId || initialCall?.id || '')

  // Step 1: About You
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState(user?.phone ? formatPhone(user.phone) : '')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('')

  // Step 2: Experience
  const [languages, setLanguages] = useState('')
  const [actingExperience, setActingExperience] = useState('')
  const [portfolio, setPortfolio] = useState(user?.portfolioUrl ?? '')
  const [socialMedia, setSocialMedia] = useState('')
  const [actingReel, setActingReel] = useState('')
  const [resumeUrl, setResumeUrl] = useState(user?.resumeUrl ?? '')
  const [resumeName, setResumeName] = useState(user?.resumeUrl ? 'Profile Resume' : '')
  const [headshotUrl, setHeadshotUrl] = useState(user?.avatarUrl ?? '')
  const [headshotName, setHeadshotName] = useState(user?.avatarUrl ? 'Profile Photo' : '')

  // Step 3: Audition
  const [selfTape, setSelfTape] = useState('')

  // Step 4: Availability
  const [availableForShoot, setAvailableForShoot] = useState('')
  const [currentLocation, setCurrentLocation] = useState('')
  const [willingToTravel, setWillingToTravel] = useState('')
  const [availabilityNotes, setAvailabilityNotes] = useState('')

  // Step 5: Declaration
  const [confirm1, setConfirm1] = useState(false)
  const [confirm2, setConfirm2] = useState(false)

  const steps = ['About You', 'Your Experience', 'Audition', 'Availability', 'Declaration']

  useEffect(() => {
    if (user) {
      if (!name && user.name) setName(user.name)
      if (!email && user.email) setEmail(user.email)
      if (!phone && user.phone) setPhone(formatPhone(user.phone))
      if (!portfolio && user.portfolioUrl) setPortfolio(user.portfolioUrl)
      if (!resumeUrl && user.resumeUrl) {
        setResumeUrl(user.resumeUrl)
        setResumeName('Profile Resume')
      }
      if (!headshotUrl && user.avatarUrl) {
        setHeadshotUrl(user.avatarUrl)
        setHeadshotName('Profile Photo')
      }
    }
  }, [user])

  useEffect(() => {
    void fetchCastingCalls()
      .then((items) => {
        const combined = initialCall && !items.some((c) => c.id === initialCall.id)
          ? [initialCall, ...items]
          : items
        setCalls(combined)
        const targetId = initialCallId || initialCall?.id
        if (targetId && combined.some((c) => c.id === targetId)) {
          setSelectedCallId(targetId)
        } else if (!selectedCallId && combined.length > 0) {
          setSelectedCallId(combined[0].id)
        }
      })
      .catch(() => {
        if (initialCall) setCalls([initialCall])
      })
  }, [initialCallId, initialCall])

  const selectedCall = calls.find((c) => c.id === selectedCallId)
  const shootDates = selectedCall?.shootDates || ''

  const uploadResumeFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const url = await uploadFile(file, 'resume')
      setResumeUrl(url)
      setResumeName(file.name)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const uploadHeadshotFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const url = await uploadFile(file, 'image')
      setHeadshotUrl(url)
      setHeadshotName(file.name)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const nextStep = () => {
    setError('')
    if (step === 0) {
      if (!selectedCallId) {
        setError('Please select a casting call role.')
        return
      }
      if (!name.trim() || !email.trim() || !phone.trim() || !age.trim() || !gender || !selectedState || !selectedDistrict) {
        setError('Please fill in all required fields.')
        return
      }
      if (!isValidEmail(email)) {
        setError('Please enter a valid email address.')
        return
      }
      if (phone.replace(/\D/g, '').length !== 12) {
        setError('Phone number must have exactly 10 digits after +91.')
        return
      }
    } else if (step === 1) {
      if (!languages.trim()) {
        setError('Please specify the languages spoken.')
        return
      }
      if (!isValidUrl(portfolio) || !isValidUrl(socialMedia) || !isValidUrl(actingReel)) {
        setError('Please enter valid URL links.')
        return
      }
    } else if (step === 2) {
      if (!selfTape.trim()) {
        setError('Please provide a self-tape link.')
        return
      }
      if (!isValidUrl(selfTape)) {
        setError('Self-tape must be a valid video URL.')
        return
      }
    } else if (step === 3) {
      if (!availableForShoot) {
        setError('Please select shoot dates availability.')
        return
      }
    }
    setStep((s) => s + 1)
  }

  const prevStep = () => {
    setError('')
    setStep((s) => s - 1)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!confirm1 || !confirm2) {
      setError('Please accept terms and confirm accuracy.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await api(`/api/casting/${selectedCallId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          languages,
          selfTapeUrl: selfTape,
          additionalDetails: JSON.stringify({
            email,
            phone,
            age,
            gender,
            state: selectedState,
            district: selectedDistrict,
            actingExperience,
            portfolio,
            socialMedia,
            actingReel,
            resumeUrl,
            resumeName,
            headshotUrl,
            headshotName,
            availableForShoot,
            currentLocation,
            willingToTravel,
            availabilityNotes,
            shootDatesRetrieved: shootDates,
          }),
        }),
      })
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setBusy(false)
    }
  }

  const handleAgeInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    const clean = val.replace(/\D/g, '')
    setAge(clean)
  }

  if (submitted) {
    return (
      <div className="mt-10 rounded-2xl border border-white/10 p-6 text-center space-y-4">
        <h3 className="font-display text-2xl font-bold text-kc-white uppercase">Application submitted!</h3>
        <p className="text-sm text-kc-muted max-w-md mx-auto">
          Thanks for applying. Your profile and audition have been received.
        </p>
        <div className="pt-2">
          <PillButton
            variant="solid"
            onClick={() => {
              setStep(0)
              setSubmitted(false)
              setName('')
              setEmail('')
              setPhone('')
              setAge('')
              setGender('')
              setSelectedState('')
              setSelectedDistrict('')
              setLanguages('')
              setActingExperience('')
              setPortfolio('')
              setSocialMedia('')
              setActingReel('')
              setResumeUrl('')
              setResumeName('')
              setHeadshotUrl('')
              setHeadshotName('')
              setSelfTape('')
              setAvailableForShoot('')
              setCurrentLocation('')
              setWillingToTravel('')
              setAvailabilityNotes('')
              setConfirm1(false)
              setConfirm2(false)
            }}
          >
            Submit Another Application
          </PillButton>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-10">
      <Breadcrumbs steps={steps} currentStep={step} />
      <form onSubmit={handleSubmit} className="space-y-6">
        {step === 0 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 1 — About You</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Select Casting Call / Role *</span>
              <div className="relative mt-2">
                <select
                  required
                  disabled={lockCall}
                  value={selectedCallId}
                  onChange={(e) => setSelectedCallId(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10 ${lockCall ? 'opacity-85 cursor-not-allowed bg-zinc-900/50' : ''}`}
                >
                  {calls.length === 0 ? (
                    <option value={selectedCallId} className="bg-kc-black text-kc-subtle">
                      {initialCall ? `${initialCall.role} (${initialCall.project})` : 'Loading casting call…'}
                    </option>
                  ) : (
                    calls.map((c) => (
                      <option key={c.id} value={c.id} className="bg-kc-black text-kc-white">
                        {c.role} ({c.project})
                      </option>
                    ))
                  )}
                </select>
                {!lockCall && (
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
                )}
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Full Name *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Email Address *</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className={fieldClassName}
              />
              {email && !isValidEmail(email) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid email address (e.g. name@domain.com).</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Phone Number *</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => handlePhoneChange(e, setPhone)}
                placeholder="+91 10-digit number"
                className={fieldClassName}
              />
              {phone && phone.replace(/\D/g, '').length !== 12 && (
                <p className="mt-1.5 text-xs text-kc-accent">Phone number must be exactly 10 digits after +91.</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Age *</span>
              <input
                type="number"
                required
                min="1"
                step="1"
                value={age}
                onChange={handleAgeInputChange}
                placeholder="Enter your age"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Gender *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select Gender</option>
                  <option value="Male" className="bg-kc-black">Male</option>
                  <option value="Female" className="bg-kc-black">Female</option>
                  <option value="Others" className="bg-kc-black">Others</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">State *</span>
              <div className="relative mt-2">
                <select
                  required
                  value={selectedState}
                  onChange={(e) => {
                    setSelectedState(e.target.value)
                    setSelectedDistrict('')
                  }}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select State</option>
                  {statesData.map((item) => (
                    <option key={item.state} value={item.state} className="bg-kc-black">{item.state}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            {selectedState && (
              <label className="block animate-in fade-in slide-in-from-top-2 duration-200">
                <span className="text-sm font-medium text-kc-white">District *</span>
                <div className="relative mt-2">
                  <select
                    required
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className={`${fieldClassName} mt-0 appearance-none pr-10`}
                  >
                    <option value="" disabled className="bg-kc-black text-kc-subtle">Select District</option>
                    {(statesData.find((item) => item.state === selectedState)?.districts || []).map((dist) => (
                      <option key={dist} value={dist} className="bg-kc-black">{dist}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
                </div>
              </label>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 2 — Your Experience</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Languages Spoken *</span>
              <MultiSelectLanguages selected={languages} onChange={setLanguages} />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Acting Experience</span>
              <textarea
                rows={3}
                value={actingExperience}
                onChange={(e) => setActingExperience(e.target.value)}
                placeholder="Tell us briefly about your acting experience, if any."
                className={`${fieldClassName} resize-y min-h-[96px]`}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Portfolio / Website</span>
              <input
                type="url"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                placeholder="https://yourportfolio.com"
                className={fieldClassName}
              />
              {portfolio && !isValidUrl(portfolio) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Instagram / Social Media</span>
              <input
                type="url"
                value={socialMedia}
                onChange={(e) => setSocialMedia(e.target.value)}
                placeholder="https://instagram.com/yourprofile"
                className={fieldClassName}
              />
              {socialMedia && !isValidUrl(socialMedia) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Acting Reel</span>
              <input
                type="url"
                value={actingReel}
                onChange={(e) => setActingReel(e.target.value)}
                placeholder="https://vimeo.com/..."
                className={fieldClassName}
              />
              {actingReel && !isValidUrl(actingReel) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
            <div>
              <span className="text-sm font-medium text-kc-white">Resume / CV</span>
              <input
                type="file"
                className="sr-only"
                id="casting-resume-input"
                onChange={uploadResumeFile}
              />
              <label
                htmlFor="casting-resume-input"
                className="mt-2 flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-[2rem] border border-white/25 px-4 py-6 text-center transition-colors hover:border-kc-white"
              >
                <Upload className="size-6 text-kc-white" strokeWidth={1.5} />
                <span className="mt-2 text-sm font-medium text-kc-white">
                  {resumeName || 'Upload Resume'}
                </span>
              </label>
            </div>
            <div>
              <span className="text-sm font-medium text-kc-white">Headshot</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                id="casting-headshot-input"
                onChange={uploadHeadshotFile}
              />
              <label
                htmlFor="casting-headshot-input"
                className="mt-2 flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-[2rem] border border-white/25 px-4 py-6 text-center transition-colors hover:border-kc-white"
              >
                <Upload className="size-6 text-kc-white" strokeWidth={1.5} />
                <span className="mt-2 text-sm font-medium text-kc-white">
                  {headshotName || 'Upload Headshot'}
                </span>
              </label>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 3 — Audition</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Self-Tape / Audition Video *</span>
              <span className="mt-1 block text-xs text-kc-subtle">Please upload or share a link to your self-tape or audition reel as requested in the casting call.</span>
              <input
                type="url"
                required
                value={selfTape}
                onChange={(e) => setSelfTape(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className={fieldClassName}
              />
              {selfTape && !isValidUrl(selfTape) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 4 — Availability</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">
                Are you available for the shoot dates: <span className="text-kc-accent font-semibold">{shootDates || 'To be announced'}</span>? *
              </span>
              <div className="relative mt-2">
                <select
                  required
                  value={availableForShoot}
                  onChange={(e) => setAvailableForShoot(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" disabled className="bg-kc-black text-kc-subtle">Select option</option>
                  <option value="Yes" className="bg-kc-black">Yes</option>
                  <option value="No" className="bg-kc-black">No</option>
                  <option value="Need to discuss" className="bg-kc-black">Need to discuss</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Current Location</span>
              <input
                type="text"
                value={currentLocation}
                onChange={(e) => setCurrentLocation(e.target.value)}
                placeholder="Where will you be during the shoot period?"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Willing to Travel?</span>
              <div className="relative mt-2">
                <select
                  value={willingToTravel}
                  onChange={(e) => setWillingToTravel(e.target.value)}
                  className={`${fieldClassName} mt-0 appearance-none pr-10`}
                >
                  <option value="" className="bg-kc-black text-kc-subtle">Select option</option>
                  <option value="Yes" className="bg-kc-black">Yes</option>
                  <option value="No" className="bg-kc-black">No</option>
                  <option value="Depends on the project" className="bg-kc-black">Depends on the project</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Additional Availability Notes</span>
              <textarea
                rows={3}
                value={availabilityNotes}
                onChange={(e) => setAvailabilityNotes(e.target.value)}
                placeholder="Tell us anything we should know about your availability."
                className={`${fieldClassName} resize-y min-h-[96px]`}
              />
            </label>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Declaration</h4>
            <div className="space-y-3 rounded-2xl border border-white/10 p-4">
              <label className="flex items-start gap-2.5 text-sm text-kc-white cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirm1}
                  onChange={(e) => setConfirm1(e.target.checked)}
                  className="mt-1 shrink-0"
                />
                <span>I confirm that the information provided is accurate. *</span>
              </label>
              <label className="flex items-start gap-2.5 text-sm text-kc-white cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirm2}
                  onChange={(e) => setConfirm2(e.target.checked)}
                  className="mt-1 shrink-0"
                />
                <span>I agree to Kadhai Club’s casting and submission terms. *</span>
              </label>
            </div>
          </div>
        )}

        {error && (
          <p className="text-center text-sm text-kc-accent" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          {step > 0 && (
            <PillButton type="button" variant="outline" onClick={prevStep} className="flex-1 py-3" disabled={busy}>
              Back
            </PillButton>
          )}
          {step < steps.length - 1 ? (
            <PillButton type="button" variant="solid" onClick={nextStep} className="flex-1 py-3" disabled={busy}>
              {busy ? 'Uploading...' : 'Next'}
            </PillButton>
          ) : (
            <PillButton type="submit" variant="solid" className="flex-1 py-3" disabled={busy || !confirm1 || !confirm2}>
              {busy ? 'Submitting…' : 'Submit Application'}
            </PillButton>
          )}
        </div>
      </form>
    </div>
  )
}

export function InternshipSubmitForm({
  initialInternshipId,
  lockInternship,
  initialRole,
  initialInternship,
}: {
  initialInternshipId?: string
  lockInternship?: boolean
  initialRole?: string
  initialInternship?: Internship
} = {}) {
  const { user } = useAuth()
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [internships, setInternships] = useState<Internship[]>(
    initialInternship ? [initialInternship] : [],
  )
  const [selectedInternshipId, setSelectedInternshipId] = useState(
    initialInternshipId || initialInternship?.id || '',
  )

  // Step 1: About You
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState(user?.phone ? formatPhone(user.phone) : '')
  const [portfolio, setPortfolio] = useState(user?.portfolioUrl ?? '')

  // Step 2: Resume
  const [role, setRole] = useState(initialRole || initialInternship?.title || '')
  const [reason, setReason] = useState('')
  const [resumeUrl, setResumeUrl] = useState(user?.resumeUrl ?? '')
  const [resumeName, setResumeName] = useState(user?.resumeUrl ? 'Profile Resume' : '')

  // Step 3: Declaration
  const [confirm1, setConfirm1] = useState(false)

  const steps = ['About You', 'Resume & Info', 'Declaration']

  useEffect(() => {
    if (user) {
      if (!name && user.name) setName(user.name)
      if (!email && user.email) setEmail(user.email)
      if (!phone && user.phone) setPhone(formatPhone(user.phone))
      if (!portfolio && user.portfolioUrl) setPortfolio(user.portfolioUrl)
      if (!resumeUrl && user.resumeUrl) {
        setResumeUrl(user.resumeUrl)
        setResumeName('Profile Resume')
      }
    }
  }, [user])

  useEffect(() => {
    void fetchInternships()
      .then((items) => {
        const combined = initialInternship && !items.some((i) => i.id === initialInternship.id)
          ? [initialInternship, ...items]
          : items
        setInternships(combined)
        const targetId = initialInternshipId || selectedInternshipId || combined[0]?.id
        if (targetId) {
          setSelectedInternshipId(targetId)
          const target = combined.find((i) => i.id === targetId)
          if (target) setRole(target.title)
        }
      })
      .catch(() => {
        if (initialInternship) setInternships([initialInternship])
      })
  }, [initialInternshipId, initialInternship])

  const uploadResumeFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const url = await uploadFile(file, 'resume')
      setResumeUrl(url)
      setResumeName(file.name)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const nextStep = () => {
    setError('')
    if (step === 0) {
      if (!selectedInternshipId) {
        setError('Please select an internship role.')
        return
      }
      if (!name.trim() || !email.trim() || !phone.trim()) {
        setError('Please fill in all required fields.')
        return
      }
      if (!isValidEmail(email)) {
        setError('Please enter a valid email address.')
        return
      }
      if (phone.replace(/\D/g, '').length !== 12) {
        setError('Phone number must have exactly 10 digits after +91.')
        return
      }
      if (!isValidUrl(portfolio)) {
        setError('Please enter a valid portfolio URL.')
        return
      }
    } else if (step === 1) {
      if (!reason.trim() || !resumeUrl) {
        setError('Please complete statement of interest and upload your resume.')
        return
      }
    }
    setStep((s) => s + 1)
  }

  const prevStep = () => {
    setError('')
    setStep((s) => s - 1)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!confirm1) {
      setError('Please agree to Kadhai Club’s internship terms.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await api(`/api/internships/${selectedInternshipId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          roleInterested: role,
          reason,
          portfolioUrl: portfolio,
          resumeUrl,
          additionalDetails: JSON.stringify({
            email,
            phone,
          }),
        }),
      })
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setBusy(false)
    }
  }

  if (submitted) {
    return (
      <div className="mt-10 rounded-2xl border border-white/10 p-6 text-center space-y-4">
        <h3 className="font-display text-2xl font-bold text-kc-white uppercase">Application submitted!</h3>
        <p className="text-sm text-kc-muted max-w-md mx-auto">
          Thanks for applying. Your internship application has been received.
        </p>
        <div className="pt-2">
          <PillButton
            variant="solid"
            onClick={() => {
              setStep(0)
              setSubmitted(false)
              setName('')
              setEmail('')
              setPhone('')
              setPortfolio('')
              setReason('')
              setResumeUrl('')
              setResumeName('')
              setConfirm1(false)
            }}
          >
            Submit Another Application
          </PillButton>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-10">
      <Breadcrumbs steps={steps} currentStep={step} />
      <form onSubmit={handleSubmit} className="space-y-6">
        {step === 0 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 1 — About You</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Select Internship Role *</span>
              <div className="relative mt-2">
                <select
                  required
                  disabled={lockInternship}
                  value={selectedInternshipId}
                  onChange={(e) => {
                    const id = e.target.value
                    setSelectedInternshipId(id)
                    const selected = internships.find((item) => item.id === id)
                    if (selected) setRole(selected.title)
                  }}
                  className={`${fieldClassName} mt-0 appearance-none pr-10 ${lockInternship ? 'opacity-85 cursor-not-allowed bg-zinc-900/50' : ''}`}
                >
                  {internships.length === 0 ? (
                    <option value={selectedInternshipId} className="bg-kc-black text-kc-subtle">
                      {initialRole || initialInternship?.title || 'Loading internship…'}
                    </option>
                  ) : (
                    internships.map((item) => (
                      <option key={item.id} value={item.id} className="bg-kc-black text-kc-white">
                        {item.title} ({item.location})
                      </option>
                    ))
                  )}
                </select>
                {!lockInternship && (
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-kc-muted" />
                )}
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Name *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className={fieldClassName}
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Email Address *</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className={fieldClassName}
              />
              {email && !isValidEmail(email) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid email address (e.g. name@domain.com).</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Phone Number *</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => handlePhoneChange(e, setPhone)}
                placeholder="+91 10-digit number"
                className={fieldClassName}
              />
              {phone && phone.replace(/\D/g, '').length !== 12 && (
                <p className="mt-1.5 text-xs text-kc-accent">Phone number must be exactly 10 digits after +91.</p>
              )}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Portfolio / Website</span>
              <input
                type="url"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                placeholder="https://yourportfolio.com"
                className={fieldClassName}
              />
              {portfolio && !isValidUrl(portfolio) && (
                <p className="mt-1.5 text-xs text-kc-accent">Please enter a valid URL (starting with http:// or https://).</p>
              )}
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Section 2 — Details & Resume</h4>
            <label className="block">
              <span className="text-sm font-medium text-kc-white">Why this role? *</span>
              <textarea
                required
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Write a short summary about your interest"
                className={`${fieldClassName} min-h-[96px] resize-y`}
              />
            </label>
            <div>
              <span className="text-sm font-medium text-kc-white">Upload Resume *</span>
              <input
                type="file"
                className="sr-only"
                id="internship-resume-input"
                onChange={uploadResumeFile}
              />
              <label
                htmlFor="internship-resume-input"
                className="mt-2 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-[2rem] border border-white/25 px-4 py-8 text-center transition-colors hover:border-kc-white"
              >
                <Upload className="size-7 text-kc-white" strokeWidth={1.5} />
                <span className="mt-3 text-sm font-medium text-kc-white">
                  {resumeName || 'Attach Your Resume'}
                </span>
                <span className="mt-1 text-xs text-kc-subtle">Supported Formats: PDF/Docx (4 MB Max)</span>
              </label>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h4 className={sectionHeaderClass}>Declaration</h4>
            <div className="space-y-3 rounded-2xl border border-white/10 p-4">
              <label className="flex items-start gap-2.5 text-sm text-kc-white cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirm1}
                  onChange={(e) => setConfirm1(e.target.checked)}
                  className="mt-1 shrink-0"
                />
                <span>I agree to Kadhai Club’s internship terms. *</span>
              </label>
            </div>
          </div>
        )}

        {error && (
          <p className="text-center text-sm text-kc-accent" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          {step > 0 && (
            <PillButton type="button" variant="outline" onClick={prevStep} className="flex-1 py-3" disabled={busy}>
              Back
            </PillButton>
          )}
          {step < steps.length - 1 ? (
            <PillButton type="button" variant="solid" onClick={nextStep} className="flex-1 py-3" disabled={busy}>
              {busy ? 'Uploading...' : 'Next'}
            </PillButton>
          ) : (
            <PillButton type="submit" variant="solid" className="flex-1 py-3" disabled={busy || !confirm1}>
              {busy ? 'Submitting…' : 'Submit Internship Application'}
            </PillButton>
          )}
        </div>
      </form>
    </div>
  )
}

export function SubmitWorkFormSection() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab') as SubmitMode | null
  const validTabs: SubmitMode[] = ['script', 'project', 'casting', 'internship']
  const initialMode: SubmitMode = tabParam && validTabs.includes(tabParam) ? tabParam : 'script'

  const [mode, setMode] = useState<SubmitMode>(initialMode)

  useEffect(() => {
    if (tabParam && validTabs.includes(tabParam)) {
      setMode(tabParam)
    }
  }, [tabParam])

  const handleModeChange = (newMode: SubmitMode) => {
    setMode(newMode)
    setSearchParams({ tab: newMode }, { replace: true })
  }

  return (
    <section className="bg-kc-black px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-20 lg:px-8">
      <div className="mx-auto max-w-xl">
        <SectionHeader title="SUBMIT YOUR WORK" />

        <div className="mt-8 sm:mt-10">
          <ModeToggle mode={mode} onChange={handleModeChange} />
        </div>

        {mode === 'script' && <ScriptForm />}
        {mode === 'project' && <ProjectForm />}
        {mode === 'casting' && <CastingSubmitForm />}
        {mode === 'internship' && <InternshipSubmitForm />}

        <div className="mx-auto mt-6 max-w-md space-y-3 text-center text-xs leading-relaxed text-kc-subtle sm:mt-8 sm:text-sm">
          {mode === 'project' ? (
            <p>
              We review on the strength of the story and craft, not the budget or the camera it was
              shot on.
            </p>
          ) : null}
          <p>{notice}</p>
        </div>
      </div>
    </section>
  )
}
