import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  CheckCircle,
  XCircle,
  FileText,
  AlertCircle,
  FileSignature,
  FileCheck2,
  ListCollapse,
  ChevronsUpDown,
  Search,
  UserCheck
} from 'lucide-react';
import { Candidate, CandidateChecklist } from '../types';

interface VerificationViewProps {
  candidates: Candidate[];
  setCandidates: (data: Candidate[]) => void;
  selectedCandidateForVerification: Candidate | null;
  setSelectedCandidateForVerification: (c: Candidate | null) => void;
  showToast: (msg: string, type: 'success' | 'error') => void;
}

export default function VerificationView({
  candidates,
  setCandidates,
  selectedCandidateForVerification,
  setSelectedCandidateForVerification,
  showToast,
}: VerificationViewProps) {
  const [candidateSearch, setCandidateSearch] = useState('');
  const [activeCandidate, setActiveCandidate] = useState<Candidate | null>(null);

  // Sub-checklist section collapse
  const [isStatementExpanded, setIsStatementExpanded] = useState(true);

  // Sync with selected candidate from other views if passed
  useEffect(() => {
    if (selectedCandidateForVerification) {
      setActiveCandidate(selectedCandidateForVerification);
    } else if (candidates.length > 0 && !activeCandidate) {
      setActiveCandidate(candidates[0]);
    }
  }, [selectedCandidateForVerification, candidates]);

  // List of candidates matching search
  const filteredList = candidates.filter(
    (c) =>
      c.namaLengkap.toLowerCase().includes(candidateSearch.toLowerCase()) ||
      c.noRegistrasi.toLowerCase().includes(candidateSearch.toLowerCase())
  );

  // Handle Checklist Change
  const handleChecklistChange = (field: keyof Omit<CandidateChecklist, 'subPernyataan'>, val: any) => {
    if (!activeCandidate) return;

    const updatedChecklist = {
      ...activeCandidate.checklist,
      [field]: val,
    };

    updateCandidateChecklist(activeCandidate.id, updatedChecklist);
  };

  // Handle Sub-statement Checklist Change
  const handleSubStatementChange = (field: keyof CandidateChecklist['subPernyataan'], val: boolean) => {
    if (!activeCandidate) return;

    const updatedSub = {
      ...activeCandidate.checklist.subPernyataan,
      [field]: val,
    };

    // Auto-compute parent "suratPernyataan" status
    const allSubChecked = Object.values(updatedSub).every((x) => x === true);

    const updatedChecklist = {
      ...activeCandidate.checklist,
      subPernyataan: updatedSub,
      suratPernyataan: allSubChecked, // Set to true only if all 12 items are checked
    };

    updateCandidateChecklist(activeCandidate.id, updatedChecklist);
  };

  // Shared function to calculate & update state
  const updateCandidateChecklist = (candId: string, checklist: CandidateChecklist, forceStatus?: Candidate['statusVerifikasi'], customCatatan?: string) => {
    // Check if everything is complete
    const allPrimaryChecked =
      checklist.ktp &&
      checklist.kk &&
      checklist.ijazah &&
      checklist.aktaLahir &&
      checklist.skck &&
      checklist.suratSehat &&
      checklist.pasFoto &&
      checklist.suratPernyataan; // This is true only if all 12 sub items are checked

    const autoStatus: Candidate['statusVerifikasi'] = allPrimaryChecked ? 'Lengkap' : 'Belum Lengkap';

    const finalStatus = forceStatus || (activeCandidate?.statusVerifikasi === 'Terverifikasi' || activeCandidate?.statusVerifikasi === 'TMS' ? activeCandidate.statusVerifikasi : autoStatus);

    const updatedCandidates = candidates.map((c) => {
      if (c.id === candId) {
        const itemCatatan = customCatatan !== undefined ? customCatatan : c.catatanPanitia;
        return {
          ...c,
          checklist,
          statusVerifikasi: forceStatus ? forceStatus : (c.statusVerifikasi === 'Terverifikasi' || c.statusVerifikasi === 'TMS' ? c.statusVerifikasi : autoStatus),
          catatanPanitia: itemCatatan,
        };
      }
      return c;
    });

    setCandidates(updatedCandidates);

    // Sync active candidate display state
    const syncedActive = updatedCandidates.find((c) => c.id === candId);
    if (syncedActive) {
      setActiveCandidate(syncedActive);
    }
  };

  // Final Action: Setujui (Lolos)
  const handleApprove = () => {
    if (!activeCandidate) return;

    // Check if currently complete first
    const allPrimaryChecked =
      activeCandidate.checklist.ktp &&
      activeCandidate.checklist.kk &&
      activeCandidate.checklist.ijazah &&
      activeCandidate.checklist.aktaLahir &&
      activeCandidate.checklist.skck &&
      activeCandidate.checklist.suratSehat &&
      activeCandidate.checklist.pasFoto &&
      activeCandidate.checklist.suratPernyataan;

    if (!allPrimaryChecked) {
      if (!confirm('Peringatan: Berkas calon belum lengkap! Apakah Anda tetap ingin menyetujui calon ini sebagai Lolos Administrasi?')) {
        return;
      }
    }

    updateCandidateChecklist(activeCandidate.id, activeCandidate.checklist, 'Terverifikasi');
    showToast(`Calon ${activeCandidate.namaLengkap} disetujui sebagai TERVERIFIKASI!`, 'success');
  };

  // Final Action: TMS (Tidak Memenuhi Syarat)
  const handleReject = () => {
    if (!activeCandidate) return;

    if (!activeCandidate.catatanPanitia.trim()) {
      showToast('Wajib menuliskan alasan penolakan pada kolom Catatan Panitia!', 'error');
      return;
    }

    updateCandidateChecklist(activeCandidate.id, activeCandidate.checklist, 'TMS');
    showToast(`Calon ${activeCandidate.namaLengkap} ditandai sebagai TIDAK MEMENUHI SYARAT (TMS)!`, 'error');
  };

  // Reset to auto status
  const handleResetToAuto = () => {
    if (!activeCandidate) return;
    updateCandidateChecklist(activeCandidate.id, activeCandidate.checklist, undefined);
    showToast(`Status verifikasi ${activeCandidate.namaLengkap} diatur ulang ke otomatis.`, 'success');
  };

  // Helper colors
  const getVerificationStatusColor = (status: Candidate['statusVerifikasi']) => {
    switch (status) {
      case 'Terverifikasi':
        return 'bg-emerald-500 text-white dark:bg-emerald-600';
      case 'Lengkap':
        return 'bg-blue-500 text-white dark:bg-blue-600';
      case 'TMS':
        return 'bg-rose-500 text-white dark:bg-rose-600';
      default:
        return 'bg-amber-500 text-white dark:bg-amber-600';
    }
  };

  const getPercentageComplete = (candidate: Candidate) => {
    const checklist = candidate.checklist;
    let checkedCount = 0;
    const totalItems = 9; // A to I

    if (checklist.ktp) checkedCount++;
    if (checklist.kk) checkedCount++;
    if (checklist.ijazah) checkedCount++;
    if (checklist.aktaLahir) checkedCount++;
    if (checklist.skck) checkedCount++;
    if (checklist.suratSehat) checkedCount++;
    if (checklist.pasFoto) checkedCount++;
    if (checklist.persetujuanAtasan) checkedCount++; // PNS/TNI/POLRI choice is always valid (serves as checked)
    if (checklist.suratPernyataan) checkedCount++;

    return Math.round((checkedCount / totalItems) * 100);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="verification-view">
      
      {/* Left Column: Candidate List Selector */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 flex flex-col h-[75vh]">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3.5 mb-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5 font-display">
            <UserCheck className="w-4.5 h-4.5 text-emerald-600" />
            Pilih Calon untuk Verifikasi
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Klik nama calon untuk membuka lembar kerja verifikasi.</p>
        </div>

        {/* Search candidates */}
        <div className="relative mb-3 shrink-0">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-450" />
          <input
            type="text"
            placeholder="Cari calon..."
            value={candidateSearch}
            onChange={(e) => setCandidateSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition-all font-sans"
          />
        </div>

        {/* List of candidates */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {filteredList.length > 0 ? (
            filteredList.map((c) => {
              const isActive = activeCandidate?.id === c.id;
              const percentage = getPercentageComplete(c);
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setActiveCandidate(c);
                    setSelectedCandidateForVerification(c);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs flex flex-col gap-1.5 cursor-pointer
                    ${
                      isActive
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-500/60 shadow-sm'
                        : 'bg-slate-50/40 dark:bg-slate-900/30 border-slate-150 dark:border-slate-850 hover:bg-slate-100/60 dark:hover:bg-slate-800/50'
                    }
                  `}
                >
                  <div className="flex justify-between items-start w-full">
                    <span className="font-bold text-slate-900 dark:text-white truncate block max-w-[150px]">{c.namaLengkap}</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase text-white tracking-wide ${getVerificationStatusColor(c.statusVerifikasi)}`}>
                      {c.statusVerifikasi}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mt-0.5">
                    <span>{c.noRegistrasi}</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{percentage}% Berkas</span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-250 dark:bg-slate-800 h-1 rounded overflow-hidden mt-1">
                    <div className="bg-emerald-550 h-full transition-all duration-300" style={{ width: `${percentage}%` }} />
                  </div>
                </button>
              );
            })
          ) : (
            <div className="text-center text-slate-400 py-12 text-xs font-sans">Tidak ada pendaftar yang cocok</div>
          )}
        </div>
      </div>

      {/* Right Column: Verifier Workbench */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 flex flex-col h-auto lg:h-[75vh]">
        {activeCandidate ? (
          <div className="flex flex-col h-full overflow-hidden">
            
            {/* Workbench Header */}
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3.5 mb-4 flex justify-between items-start shrink-0">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">WORKBENCH VERIFIKATOR PANITIA</span>
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 font-display">
                  <ClipboardCheck className="w-5 h-5 text-emerald-600" />
                  Verifikasi Berkas Fisik: <span className="text-emerald-700 dark:text-emerald-400">{activeCandidate.namaLengkap}</span>
                </h4>
                <p className="text-xs text-slate-400 font-mono">No Reg: <strong>{activeCandidate.noRegistrasi}</strong> • Keterwakilan: <strong>{activeCandidate.jenisKeterwakilan} ({activeCandidate.pilihanWilayah || 'Perempuan'})</strong></p>
              </div>

              <div className="text-right flex flex-col items-end gap-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Status Saat Ini:</span>
                <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase text-white ${getVerificationStatusColor(activeCandidate.statusVerifikasi)}`}>
                  {activeCandidate.statusVerifikasi}
                </span>
              </div>
            </div>

            {/* Scrollable checklists area */}
            <div className="flex-1 overflow-y-auto space-y-5 pr-1 py-1 custom-scrollbar">
              {/* Primary Checklist (A to H) */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1.5 uppercase tracking-wider flex items-center gap-1.5 font-display">
                  <FileCheck2 className="w-4.5 h-4.5 text-emerald-600" />
                  PERSYARATAN ADMINISTRASI UTAMA (FISIK)
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* KTP */}
                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-950/40 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={activeCandidate.checklist.ktp}
                      onChange={(e) => handleChecklistChange('ktp', e.target.checked)}
                      className="w-4 h-4 text-emerald-600 accent-emerald-600 mt-0.5 rounded cursor-pointer"
                    />
                    <div className="space-y-0.5">
                      <span className="font-extrabold text-slate-900 dark:text-white">A. Fotocopy KTP</span>
                      <p className="text-[10px] text-slate-400">Menyertakan fotocopy KTP (asli diperlihatkan).</p>
                    </div>
                  </label>

                  {/* KK */}
                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-950/40 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={activeCandidate.checklist.kk}
                      onChange={(e) => handleChecklistChange('kk', e.target.checked)}
                      className="w-4 h-4 text-emerald-600 accent-emerald-600 mt-0.5 rounded cursor-pointer"
                    />
                    <div className="space-y-0.5">
                      <span className="font-extrabold text-slate-900 dark:text-white">B. Fotocopy Kartu Keluarga</span>
                      <p className="text-[10px] text-slate-400">Menyertakan KK yang sudah ber-barcode.</p>
                    </div>
                  </label>

                  {/* IJAZAH */}
                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-950/40 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={activeCandidate.checklist.ijazah}
                      onChange={(e) => handleChecklistChange('ijazah', e.target.checked)}
                      className="w-4 h-4 text-emerald-600 accent-emerald-600 mt-0.5 rounded cursor-pointer"
                    />
                    <div className="space-y-0.5">
                      <span className="font-extrabold text-slate-900 dark:text-white">C. Fotocopy Ijazah Terakhir</span>
                      <p className="text-[10px] text-slate-400">Minimal SLTP / Sederajat (dilegalisir basah).</p>
                    </div>
                  </label>

                  {/* AKTA LAHIR */}
                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-950/40 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={activeCandidate.checklist.aktaLahir}
                      onChange={(e) => handleChecklistChange('aktaLahir', e.target.checked)}
                      className="w-4 h-4 text-emerald-600 accent-emerald-600 mt-0.5 rounded cursor-pointer"
                    />
                    <div className="space-y-0.5">
                      <span className="font-extrabold text-slate-900 dark:text-white">D. Fotocopy Akta Kelahiran</span>
                      <p className="text-[10px] text-slate-400">Atau Surat Keterangan Kenal Lahir dilegalisir.</p>
                    </div>
                  </label>

                  {/* SKCK */}
                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-950/40 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={activeCandidate.checklist.skck}
                      onChange={(e) => handleChecklistChange('skck', e.target.checked)}
                      className="w-4 h-4 text-emerald-600 accent-emerald-600 mt-0.5 rounded cursor-pointer"
                    />
                    <div className="space-y-0.5">
                      <span className="font-extrabold text-slate-900 dark:text-white">E. SKCK Asli</span>
                      <p className="text-[10px] text-slate-400">Surat Keterangan Catatan Kepolisian yang berlaku.</p>
                    </div>
                  </label>

                  {/* SURAT SEHAT */}
                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-950/40 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={activeCandidate.checklist.suratSehat}
                      onChange={(e) => handleChecklistChange('suratSehat', e.target.checked)}
                      className="w-4 h-4 text-emerald-600 accent-emerald-600 mt-0.5 rounded cursor-pointer"
                    />
                    <div className="space-y-0.5">
                      <span className="font-extrabold text-slate-900 dark:text-white">F. Surat Keterangan Sehat & Bebas Narkoba</span>
                      <p className="text-[10px] text-slate-400">Resmi dari Dokter RS Pemerintah / Puskesmas.</p>
                    </div>
                  </label>

                  {/* PAS FOTO */}
                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-950/40 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={activeCandidate.checklist.pasFoto}
                      onChange={(e) => handleChecklistChange('pasFoto', e.target.checked)}
                      className="w-4 h-4 text-emerald-600 accent-emerald-600 mt-0.5 rounded cursor-pointer"
                    />
                    <div className="space-y-0.5">
                      <span className="font-extrabold text-slate-900 dark:text-white">H. Pas Foto Berwarna 4x6 (3 Lembar)</span>
                      <p className="text-[10px] text-slate-400">Terbaru latar belakang merah.</p>
                    </div>
                  </label>

                  {/* PERSETUJUAN ATASAN DIRECT OPTION */}
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-850 flex flex-col justify-between gap-1.5 bg-white dark:bg-slate-900">
                    <div className="space-y-0.5">
                      <span className="font-extrabold text-slate-900 dark:text-white text-xs">G. Surat Persetujuan Atasan Langsung</span>
                      <p className="text-[10px] text-slate-400">Khusus bagi PNS / TNI / POLRI aktif.</p>
                    </div>
                    <select
                      value={activeCandidate.checklist.persetujuanAtasan}
                      onChange={(e) => handleChecklistChange('persetujuanAtasan', e.target.value)}
                      className="w-full mt-1.5 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none cursor-pointer transition-all"
                    >
                      <option value="Tidak Perlu">Tidak Diperlukan (Bukan PNS/TNI/Polri)</option>
                      <option value="Ya">Ada (Telah Dilampirkan)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Collapsible I: Surat Pernyataan Checklist (12 items) */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/20 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setIsStatementExpanded(!isStatementExpanded)}
                  className="w-full p-4 flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-250 bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100/60 dark:hover:bg-slate-850 transition-colors cursor-pointer border-b border-slate-200 dark:border-slate-800"
                >
                  <span className="flex items-center gap-1.5 uppercase tracking-wider font-display">
                    <FileSignature className="w-4.5 h-4.5 text-emerald-600" />
                    I. Surat Pernyataan (12 Butir Persyaratan Integritas)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-mono ${activeCandidate.checklist.suratPernyataan ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {activeCandidate.checklist.suratPernyataan ? 'Lengkap (12/12)' : 'Belum Lengkap'}
                    </span>
                    <ChevronsUpDown className="w-4.5 h-4.5 text-slate-400" />
                  </div>
                </button>

                {isStatementExpanded && (
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] bg-white dark:bg-slate-900/60">
                    {[
                      { field: 'bertaqwa', label: '1. Bertaqwa kepada Tuhan Yang Maha Esa' },
                      { field: 'pancasilaUudNkri', label: '2. Memegang tehgug & mengamalkan Pancasila, UUD 1945, NKRI & Bhineka Tunggal Ika' },
                      { field: 'usiaNikah', label: '3. Berusia paling rendah 20 tahun atau sudah/pernah menikah' },
                      { field: 'bukanPerangkat', label: '4. Bukan sebagai Perangkat Desa' },
                      { field: 'bukanLkd', label: '5. Bukan sebagai Pengurus Lembaga Kemasyarakatan Desa (LKD)' },
                      { field: 'bukanLsm', label: '6. Bukan sebagai Pengurus Lembaga Swadaya Masyarakat (LSM)' },
                      { field: 'bersediaDicalonkan', label: '7. Bersedia dicalonkan menjadi anggota BPD' },
                      { field: 'wakilPenduduk', label: '8. Wakil penduduk yang dipilih secara demokratis' },
                      { field: 'kenalKarakteristik', label: '9. Mengenal karakteristik sosial, budaya & lingkungan desa' },
                      { field: 'tidakPidana', label: '10. Tidak pernah dijatuhi pidana penjara di atas 5 tahun' },
                      { field: 'sehatJasmaniRohani', label: '11. Sehat Jasmani dan Rohani' },
                      { field: 'maksTigaPeriode', label: '12. Tidak menjabat sebagai anggota BPD selama 3 kali masa keanggotaan' },
                    ].map((item, idx) => (
                      <label key={idx} className="flex items-start gap-2 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-950/25 cursor-pointer transition-all border border-slate-100 dark:border-slate-850">
                        <input
                          type="checkbox"
                          checked={(activeCandidate.checklist.subPernyataan as any)[item.field]}
                          onChange={(e) => handleSubStatementChange(item.field as any, e.target.checked)}
                          className="w-3.5 h-3.5 text-emerald-600 accent-emerald-600 mt-0.5 rounded cursor-pointer"
                        />
                        <span className="text-slate-750 dark:text-slate-350 leading-normal">{item.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Verification decision panel */}
            <div className="border-t border-slate-150 dark:border-slate-800/80 pt-4 mt-4 space-y-3 shrink-0 bg-white dark:bg-slate-900">
              
              {/* Catatan Panitia Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block font-sans">Catatan Peninjauan Panitia / Alasan TMS:</label>
                <textarea
                  value={activeCandidate.catatanPanitia}
                  onChange={(e) => {
                    // Update notes row directly
                    const updatedCandidates = candidates.map((c) =>
                      c.id === activeCandidate.id ? { ...c, catatanPanitia: e.target.value } : c
                    );
                    setCandidates(updatedCandidates);
                    setActiveCandidate({ ...activeCandidate, catatanPanitia: e.target.value });
                  }}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-sans"
                  placeholder="Tuliskan catatan berkas, misalnya: 'Foto kurang 1 lembar', atau alasan TMS..."
                  rows={2}
                />
              </div>

              {/* Actions Grid */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-150 dark:border-slate-850">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-bold uppercase shrink-0">Kelengkapan Otomatis:</span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black rounded-lg border
                    ${
                      activeCandidate.statusVerifikasi === 'Lengkap' || activeCandidate.statusVerifikasi === 'Terverifikasi'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/60'
                        : 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/60'
                    }
                  `}>
                    {activeCandidate.statusVerifikasi === 'Lengkap' || activeCandidate.statusVerifikasi === 'Terverifikasi' ? 'LENGKAP' : 'BELUM LENGKAP'}
                  </span>
                </div>

                {/* Submit Panitia Decision */}
                <div className="flex gap-2 w-full sm:w-auto justify-end">
                  {/* Reset back to auto */}
                  {(activeCandidate.statusVerifikasi === 'Terverifikasi' || activeCandidate.statusVerifikasi === 'TMS') && (
                    <button
                      onClick={handleResetToAuto}
                      className="px-3.5 py-2 text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-800 hover:bg-slate-250 dark:hover:bg-slate-700 text-xs font-bold rounded-xl cursor-pointer transition-all active:scale-95"
                    >
                      Batal Penilaian
                    </button>
                  )}

                  {/* TMS */}
                  <button
                    onClick={handleReject}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-550 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow transition-all cursor-pointer"
                    id="btn-panitia-tms"
                  >
                    <XCircle className="w-4 h-4" />
                    TMS (Tolak Berkas)
                  </button>

                  {/* Setujui */}
                  <button
                    onClick={handleApprove}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-550 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow transition-all cursor-pointer"
                    id="btn-panitia-approve"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Setujui (Terverifikasi)
                  </button>
                </div>
              </div>

            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 py-24">
            <AlertCircle className="w-12 h-12 text-slate-300 dark:text-slate-800/40 mb-3" />
            <p className="text-sm font-semibold">Silakan pilih calon anggota BPD di sidebar kiri terlebih dahulu.</p>
          </div>
        )}
      </div>

    </div>
  );
}
