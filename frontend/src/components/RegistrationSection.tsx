import React, { useState, useRef } from 'react';
import anime from 'animejs';
import { Send, User, Hash, Phone, Mail, Layers, Calendar, Grid, CheckCircle2, AlertCircle } from 'lucide-react';
import { COURSES, YEARS, SECTIONS } from '../utils/constants';
import { RegistrationData } from './TicketModal';

interface RegistrationSectionProps {
  onSuccess: (data: RegistrationData) => void;
}

export const RegistrationSection: React.FC<RegistrationSectionProps> = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    registerNumber: '',
    phone: '',
    email: '',
    course: COURSES[0],
    year: YEARS[0],
    section: SECTIONS[0],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const cardRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    anime({
      targets: e.target.parentElement,
      scale: [1, 1.015],
      duration: 300,
      easing: 'easeOutQuad',
    });
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    anime({
      targets: e.target.parentElement,
      scale: 1,
      duration: 300,
      easing: 'easeOutQuad',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setFieldErrors({});

    // Client-side Strict Field Validation
    const errors: Record<string, string> = {};
    const trimmedName = formData.fullName.trim();
    if (!trimmedName) {
      errors.fullName = 'Full Name is required.';
    } else if (trimmedName.length < 3) {
      errors.fullName = 'Full Name must be at least 3 characters.';
    }

    if (!formData.registerNumber.trim()) {
      errors.registerNumber = 'Register Number is required.';
    }

    const cleanPhone = formData.phone.replace(/\D/g, '');
    const digitsOnly = cleanPhone.length > 10 && cleanPhone.startsWith('91') ? cleanPhone.slice(2) : cleanPhone;
    if (!formData.phone.trim()) {
      errors.phone = 'Phone Number is required.';
    } else if (digitsOnly.length !== 10) {
      errors.phone = 'Phone number must be exactly 10 digits.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = 'Email Address is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!formData.course) errors.course = 'Course selection is required.';
    if (!formData.year) errors.year = 'Year selection is required.';
    if (!formData.section) errors.section = 'Section selection is required.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMsg('Validation failed. Please check the highlighted form fields.');
      return;
    }

    setIsSubmitting(true);

    // Button pulse feedback
    anime({
      targets: buttonRef.current,
      scale: [1, 0.96, 1],
      duration: 400,
      easing: 'easeInOutQuad',
    });

    const randomTicketNum = String(Math.floor(1 + Math.random() * 9999)).padStart(4, '0');
    const ticketId = `PHYX-2026-${randomTicketNum}`;

    const apiPayload = {
      fullName: trimmedName,
      registerNumber: formData.registerNumber.trim().toUpperCase(),
      phoneNumber: digitsOnly,
      email: formData.email.trim().toLowerCase(),
      course: formData.course,
      year: formData.year,
      section: formData.section,
    };

    const ticketPayload: RegistrationData = {
      fullName: trimmedName,
      usn: formData.registerNumber,
      registerNumber: formData.registerNumber,
      phone: formData.phone,
      email: formData.email,
      department: 'Department of Physical Sciences',
      course: formData.course,
      year: formData.year,
      section: formData.section,
      ticketId,
    };

    // Construct Production API Target from Environment Variable VITE_API_URL
    const envApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '');
    const endpoint = envApiUrl ? `${envApiUrl}/api/register` : '/api/register';

    // 15-second Network Timeout Controller
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiPayload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      let result: any = {};
      try {
        result = await response.json();
      } catch (jsonErr) {
        throw new Error('Invalid response format received from server.');
      }

      // Handle 409 Conflict (Duplicate Registration)
      if (response.status === 409) {
        setErrorMsg(result.message || 'Duplicate registration. You have already registered.');
        return;
      }

      // Handle 429 Too Many Requests (Rate Limiter)
      if (response.status === 429) {
        setErrorMsg(result.message || 'Too many registration attempts. Please wait 15 minutes before retrying.');
        return;
      }

      // Handle 400 Bad Request (Validation Error)
      if (response.status === 400) {
        setErrorMsg(result.message || 'Validation failed. Please verify your inputs.');
        if (result.errors) {
          setFieldErrors(result.errors);
        }
        return;
      }

      // Handle 500 Internal Server Error / Database Failure
      if (!response.ok) {
        setErrorMsg(result.message || 'Google Sheets database unavailable. Please try again later.');
        return;
      }

      // Handle 200 OK (Success)
      setSuccessMsg('Registration Successful! Thank you for registering for 3D PHYX.');

      // Reset Form Fields
      setFormData({
        fullName: '',
        registerNumber: '',
        phone: '',
        email: '',
        course: COURSES[0],
        year: YEARS[0],
        section: SECTIONS[0],
      });

      setTimeout(() => {
        onSuccess(ticketPayload);
      }, 1000);

    } catch (err: any) {
      clearTimeout(timeoutId);
      console.error('Registration API Error:', err);

      if (err.name === 'AbortError') {
        setErrorMsg('Network timeout. Unable to connect to backend server within 15 seconds.');
      } else if (err.message && err.message.includes('Failed to fetch')) {
        setErrorMsg('Connection failed. Backend server unavailable or offline.');
      } else {
        setErrorMsg(err.message || 'Something went wrong. Please try again later.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section 
      id="registration" 
      className="relative w-full min-h-screen flex items-center justify-center px-3 sm:px-8 py-12 sm:py-16 z-20 select-none"
    >
      {/* Blueprint Specification Sheet Card Container */}
      <div 
        ref={cardRef}
        className="relative w-full max-w-4xl bg-white text-[#041a36] rounded-3xl p-5 sm:p-10 shadow-[0_25px_60px_rgba(0,0,0,0.4)] border-4 border-sky-400/40 relative overflow-hidden backdrop-blur-lg"
      >
        {/* Technical Blueprint Sheet Grid Pattern Background */}
        <div className="absolute inset-0 bg-blueprint-lines-dense opacity-10 pointer-events-none"></div>

        {/* Blueprint Sheet Technical Crosshairs in Corners */}
        <div className="absolute top-3 left-3 w-4 h-4 sm:w-6 sm:h-6 border-t-2 border-l-2 border-sky-600"></div>
        <div className="absolute top-3 right-3 w-4 h-4 sm:w-6 sm:h-6 border-t-2 border-r-2 border-sky-600"></div>
        <div className="absolute bottom-3 left-3 w-4 h-4 sm:w-6 sm:h-6 border-b-2 border-l-2 border-sky-600"></div>
        <div className="absolute bottom-3 right-3 w-4 h-4 sm:w-6 sm:h-6 border-b-2 border-r-2 border-sky-600"></div>

        {/* Blueprint Specification Sheet Title */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b-2 border-sky-200 pb-4 sm:pb-5 mb-5 sm:mb-6 gap-2 sm:gap-3">
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 text-[9px] sm:text-[10px] font-mono font-bold tracking-widest uppercase">
                FORM SPEC-3DPHYX-01
              </span>
              <span className="text-[10px] sm:text-[11px] font-mono text-sky-600 font-semibold">KRISTU JAYANTI COLLEGE</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-black font-display tracking-tight text-[#041938] mt-1">
              OFFICIAL REGISTRATION DOCKET
            </h2>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-[11px] sm:text-xs font-mono font-bold text-sky-700 block">EVENT DATE: 25.07.2026</span>
            <span className="text-[9px] sm:text-[10px] font-mono text-slate-500 uppercase">LOCATION: M105 SCIENCE BLOCK</span>
          </div>
        </div>

        {/* Success Alert Banner */}
        {successMsg && (
          <div className="mb-4 p-3.5 sm:p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-mono flex items-center space-x-3 shadow-md animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {/* Error Alert Banner */}
        {errorMsg && (
          <div className="mb-4 p-3.5 sm:p-4 rounded-2xl bg-red-50 border border-red-300 text-red-800 text-xs font-mono flex items-center space-x-3 shadow-md animate-fadeIn">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
        )}

        {/* Form Inputs Grid */}
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            
            {/* FULL NAME */}
            <div className="flex flex-col space-y-1.5 transition-all">
              <label className="text-xs font-mono font-bold text-slate-700 flex items-center space-x-1.5">
                <User className="w-3.5 h-3.5 text-sky-600" />
                <span>FULL NAME *</span>
              </label>
              <input
                type="text"
                name="fullName"
                required
                placeholder="e.g. Philip"
                value={formData.fullName}
                onChange={handleChange}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                className={`w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border-2 bg-slate-50 text-[#041a36] font-sans text-sm focus:bg-white focus:outline-none transition-colors ${
                  fieldErrors.fullName ? 'border-red-500 bg-red-50/50' : 'border-slate-200 focus:border-sky-600'
                }`}
              />
              {fieldErrors.fullName && (
                <span className="text-[10px] font-mono text-red-600 font-bold">{fieldErrors.fullName}</span>
              )}
            </div>

            {/* REGISTER NUMBER */}
            <div className="flex flex-col space-y-1.5 transition-all">
              <label className="text-xs font-mono font-bold text-slate-700 flex items-center space-x-1.5">
                <Hash className="w-3.5 h-3.5 text-sky-600" />
                <span>REGISTER NUMBER *</span>
              </label>
              <input
                type="text"
                name="registerNumber"
                required
                placeholder="e.g. 24KJC101"
                value={formData.registerNumber}
                onChange={handleChange}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                className={`w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border-2 bg-slate-50 text-[#041a36] font-mono text-sm uppercase focus:bg-white focus:outline-none transition-colors ${
                  fieldErrors.registerNumber ? 'border-red-500 bg-red-50/50' : 'border-slate-200 focus:border-sky-600'
                }`}
              />
              {fieldErrors.registerNumber && (
                <span className="text-[10px] font-mono text-red-600 font-bold">{fieldErrors.registerNumber}</span>
              )}
            </div>

            {/* PHONE */}
            <div className="flex flex-col space-y-1.5 transition-all">
              <label className="text-xs font-mono font-bold text-slate-700 flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-sky-600" />
                <span>PHONE NUMBER *</span>
              </label>
              <input
                type="tel"
                name="phone"
                required
                placeholder="e.g. 9876543210"
                value={formData.phone}
                onChange={handleChange}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                className={`w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border-2 bg-slate-50 text-[#041a36] font-sans text-sm focus:bg-white focus:outline-none transition-colors ${
                  fieldErrors.phone || fieldErrors.phoneNumber ? 'border-red-500 bg-red-50/50' : 'border-slate-200 focus:border-sky-600'
                }`}
              />
              {(fieldErrors.phone || fieldErrors.phoneNumber) && (
                <span className="text-[10px] font-mono text-red-600 font-bold">{fieldErrors.phone || fieldErrors.phoneNumber}</span>
              )}
            </div>

            {/* EMAIL */}
            <div className="flex flex-col space-y-1.5 transition-all">
              <label className="text-xs font-mono font-bold text-slate-700 flex items-center space-x-1.5">
                <Mail className="w-3.5 h-3.5 text-sky-600" />
                <span>EMAIL ADDRESS *</span>
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="e.g. student@kristujayanti.com"
                value={formData.email}
                onChange={handleChange}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                className={`w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border-2 bg-slate-50 text-[#041a36] font-sans text-sm focus:bg-white focus:outline-none transition-colors ${
                  fieldErrors.email ? 'border-red-500 bg-red-50/50' : 'border-slate-200 focus:border-sky-600'
                }`}
              />
              {fieldErrors.email && (
                <span className="text-[10px] font-mono text-red-600 font-bold">{fieldErrors.email}</span>
              )}
            </div>

            {/* COURSE */}
            <div className="flex flex-col space-y-1.5 transition-all">
              <label className="text-xs font-mono font-bold text-slate-700 flex items-center space-x-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-600" />
                <span>COURSE</span>
              </label>
              <select
                name="course"
                value={formData.course}
                onChange={handleChange}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border-2 border-slate-200 bg-slate-50 text-[#041a36] font-sans text-sm focus:border-sky-600 focus:bg-white focus:outline-none transition-colors"
              >
                {COURSES.map((course) => (
                  <option key={course} value={course}>{course}</option>
                ))}
              </select>
            </div>

            {/* YEAR */}
            <div className="flex flex-col space-y-1.5 transition-all">
              <label className="text-xs font-mono font-bold text-slate-700 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-sky-600" />
                <span>YEAR</span>
              </label>
              <select
                name="year"
                value={formData.year}
                onChange={handleChange}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border-2 border-slate-200 bg-slate-50 text-[#041a36] font-sans text-sm focus:border-sky-600 focus:bg-white focus:outline-none transition-colors"
              >
                {YEARS.map((yr) => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>

            {/* SECTION */}
            <div className="flex flex-col space-y-1.5 transition-all sm:col-span-2">
              <label className="text-xs font-mono font-bold text-slate-700 flex items-center space-x-1.5">
                <Grid className="w-3.5 h-3.5 text-sky-600" />
                <span>SECTION</span>
              </label>
              <select
                name="section"
                value={formData.section}
                onChange={handleChange}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border-2 border-slate-200 bg-slate-50 text-[#041a36] font-sans text-sm focus:border-sky-600 focus:bg-white focus:outline-none transition-colors"
              >
                {SECTIONS.map((sec) => (
                  <option key={sec} value={sec}>{sec}</option>
                ))}
              </select>
            </div>

          </div>

          {/* SIMPLIFIED REGISTER BUTTON */}
          <div className="pt-2">
            <button
              ref={buttonRef}
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-[#041938] via-[#0a3366] to-[#072d5b] text-[#ffffff] font-display font-bold text-sm sm:text-lg tracking-widest uppercase flex items-center justify-center space-x-3 shadow-xl hover:shadow-2xl hover:brightness-110 active:scale-98 transition-all cursor-pointer border border-sky-400/40 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>SUBMITTING DOCKET...</span>
                </div>
              ) : (
                <>
                  <Send className="w-4 sm:w-5 h-4 sm:h-5 text-[#00e5ff]" />
                  <span>REGISTER NOW</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </section>
  );
};
