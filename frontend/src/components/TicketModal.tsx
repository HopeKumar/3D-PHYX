import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Download, CheckCircle2, ShieldCheck, X } from 'lucide-react';

export interface RegistrationData {
  fullName: string;
  usn: string;
  registerNumber?: string;
  phone: string;
  email: string;
  department: string;
  course: string;
  year: string;
  section: string;
  ticketId: string;
}

interface TicketModalProps {
  data: RegistrationData | null;
  onClose: () => void;
}

export const TicketModal: React.FC<TicketModalProps> = ({ data, onClose }) => {
  if (!data) return null;

  // Trigger celebration confetti on view & ESC key exit
  useEffect(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00e5ff', '#38bdf8', '#ffffff', '#0f5298'],
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handlePrint = () => {
    window.print();
  };

  const regNum = data.registerNumber || data.usn;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#031024]/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-[#062447] border border-sky-400/40 rounded-2xl shadow-[0_0_50px_rgba(0,229,255,0.25)] overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Prominent High-Z Close Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 flex items-center justify-center text-white transition-all cursor-pointer shadow-lg active:scale-95"
          aria-label="Close Ticket Modal"
        >
          <X className="w-6 h-6 stroke-[2.5]" />
        </button>

        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-sky-600 via-sky-500 to-[#073670] p-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-blueprint-lines opacity-30"></div>
          <div className="relative z-10 flex flex-col items-center pt-2">
            <div className="w-12 h-12 rounded-full bg-white/20 border border-white/40 flex items-center justify-center mb-2 shadow-inner">
              <CheckCircle2 className="w-7 h-7 text-white" />
            </div>
            <span className="text-xs font-mono tracking-widest text-sky-100 uppercase">OFFICIAL REGISTRATION VERIFIED</span>
            <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white mt-1">
              3D PHYX SEASON 1 PASS
            </h2>
          </div>
        </div>

        {/* Ticket Body Blueprint Specification Card */}
        <div id="printable-ticket" className="p-6 sm:p-8 space-y-6 bg-[#062447] relative">
          
          {/* Blueprint Corner Accents */}
          <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-sky-400/60"></div>
          <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-sky-400/60"></div>
          <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-sky-400/60"></div>
          <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-sky-400/60"></div>

          {/* Admission Status Header */}
          <div className="flex items-center justify-between border-b border-sky-400/20 pb-4">
            <span className="text-sm font-mono font-bold text-sky-300 uppercase tracking-wider">OFFICIAL ADMISSION DOCKET</span>
            <div className="flex items-center space-x-2 bg-sky-400/10 border border-sky-400/30 px-3 py-1.5 rounded-lg">
              <ShieldCheck className="w-4 h-4 text-[#00e5ff]" />
              <span className="text-xs font-mono text-sky-200">VALID ADMISSION</span>
            </div>
          </div>

          {/* Student & Registration Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-sans">
            <div className="bg-[#082e5b]/60 p-3.5 rounded-xl border border-sky-400/20">
              <span className="text-[10px] font-mono text-sky-300/80 uppercase">DELEGATE NAME</span>
              <p className="font-bold text-white text-base mt-0.5">{data.fullName}</p>
            </div>

            <div className="bg-[#082e5b]/60 p-3.5 rounded-xl border border-sky-400/20">
              <span className="text-[10px] font-mono text-sky-300/80 uppercase">REGISTER NUMBER</span>
              <p className="font-mono font-bold text-sky-200 text-base mt-0.5">{regNum}</p>
            </div>

            <div className="bg-[#082e5b]/60 p-3.5 rounded-xl border border-sky-400/20">
              <span className="text-[10px] font-mono text-sky-300/80 uppercase">COURSE</span>
              <p className="font-semibold text-white mt-0.5">{data.course}</p>
            </div>

            <div className="bg-[#082e5b]/60 p-3.5 rounded-xl border border-sky-400/20">
              <span className="text-[10px] font-mono text-sky-300/80 uppercase">YEAR & SECTION</span>
              <p className="font-semibold text-white mt-0.5">{data.year} ({data.section})</p>
            </div>

            <div className="bg-[#082e5b]/60 p-3.5 rounded-xl border border-sky-400/20">
              <span className="text-[10px] font-mono text-sky-300/80 uppercase">EMAIL</span>
              <p className="font-mono text-xs text-sky-200 truncate mt-0.5">{data.email}</p>
            </div>

            <div className="bg-[#082e5b]/60 p-3.5 rounded-xl border border-sky-400/20">
              <span className="text-[10px] font-mono text-sky-300/80 uppercase">VENUE & DATE</span>
              <p className="font-semibold text-white mt-0.5">M105 Science Block | 25th July 2026</p>
            </div>
          </div>

          {/* Barcode & Holographic Stamp Footer */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between border-t border-sky-400/20 gap-4">
            {/* SVG Barcode Representation */}
            <div className="flex flex-col items-start space-y-1">
              <div className="h-8 w-48 bg-[#041a36] px-2 py-1 rounded flex items-center justify-between border border-sky-400/30">
                {Array.from({ length: 32 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-full bg-sky-200"
                    style={{ width: `${(idx % 3) + 1}px` }}
                  ></div>
                ))}
              </div>
              <span className="text-[9px] font-mono text-sky-300/60">AUTHENTICATED BY KRISTU JAYANTI COLLEGE</span>
            </div>

            {/* Print / Download Button */}
            <button
              onClick={handlePrint}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#00e5ff] text-[#041a36] font-bold text-xs font-mono tracking-wider flex items-center justify-center space-x-2 shadow-lg hover:bg-white transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>DOWNLOAD TICKET</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
