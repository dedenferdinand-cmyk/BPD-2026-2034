import React, { useState, useEffect } from 'react';
import {
  UserPlus,
  Search,
  Calendar,
  AlertTriangle,
  Info,
  CheckCircle2,
  CalendarDays
} from 'lucide-react';
import { Candidate, Dpt, SystemSettings } from '../types';
import { generateRegNumber, calculateAge, checkAgeEligibility } from '../utils/helpers';

interface CandidateRegisterViewProps {
  candidates: Candidate[];
  setCandidates: (data: Candidate[]) => void;
  dpts: Dpt[];
  settings: SystemSettings;
  showToast: (msg: string, type: 'success' | 'error') => void;
  setActiveTab: (tab: any) => void;
}

export default function CandidateRegisterView({
  candidates,
  setCandidates,
  dpts,
  settings,
  showToast,
  setActiveTab,
}: CandidateRegisterViewProps) {
  // Check if today is within registration period
  const todayStr = new Date().toISOString().split('T')[0];
  const isRegistrationOpen =
    todayStr >= settings.tanggalMulai && todayStr <= settings.tanggalSelesai;

  // Form Fields
  const [nik, setNik] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P'>('L');
  const [tempatLahir, setTempatLahir] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [statusPernikahan, setStatusPernikahan] = useState<'Belum Menikah' | 'Menikah' | 'Pernah Menikah'>('Belum Menikah');
  const [pendidikanTerakhir, setPendidikanTerakhir] = useState<'SLTP/Sederajat' | 'SLTA/Sederajat' | 'D1/D2/D3' | 'S1' | 'S2/S3'>('SLTA/Sederajat');
  const [pekerjaan, setPekerjaan] = useState('');
  const [alamat, setAlamat] = useState('');
  const [rt, setRt] = useState('01');
  const [rw, setRw] = useState('01');
  const [dusun, setDusun] = useState<'Kadus 1' | 'Kadus 2' | 'Kadus 3' | 'Kadus 4'>('Kadus 1');
  const [noHp, setNoHp] = useState('');
  const [jenisKeterwakilan, setJenisKeterwakilan] = useState<'Keterwakilan Wilayah' | 'Keterwakilan Perempuan'>('Keterwakilan Wilayah');
  const [pilihanWilayah, setPilihanWilayah] = useState<'Kadus 1' | 'Kadus 2' | 'Kadus 3' | 'Kadus 4' | null>('Kadus 1');

  // Real-time computed states
  const [computedAge, setComputedAge] = useState(0);
  const [isAgeEligible, setIsAgeEligible] = useState(true);
  const [regNumberPreview, setRegNumberPreview] = useState('');
  const [nikFoundInDpt, setNikFoundInDpt] = useState<Dpt | null>(null);

  // Sync Keterwakilan & Wilayah logic
  useEffect(() => {
    if (jenisKeterwakilan === 'Keterwakilan Perempuan') {
      setPilihanWilayah(null);
    } else {
      setPilihanWilayah(dusun); // Default to current dusun for Wilayah representation
    }
  }, [jenisKeterwakilan, dusun]);

  // Compute Age
  useEffect(() => {
    if (tanggalLahir) {
      const { eligible, age } = checkAgeEligibility(tanggalLahir, statusPernikahan);
      setComputedAge(age);
      setIsAgeEligible(eligible);
    } else {
      setComputedAge(0);
      setIsAgeEligible(true);
    }
  }, [tanggalLahir, statusPernikahan]);

  // Realtime Registration Number Preview
  useEffect(() => {
    // Generate dummy candidate object to pass to generateRegNumber
    const tempCandidate: Candidate = {
      id: 'temp',
      noRegistrasi: '',
      tanggalPendaftaran: todayStr,
      nik,
      namaLengkap,
      jenisKelamin,
      tempatLahir,
      tanggalLahir,
      umur: computedAge,
      statusPernikahan,
      pendidikanTerakhir,
      pekerjaan,
      alamat,
      rt,
      rw,
      dusun,
      noHp,
      jenisKeterwakilan,
      pilihanWilayah,
      statusVerifikasi: 'Belum Lengkap',
      catatanPanitia: '',
      checklist: {} as any,
    };

    const previewNum = generateRegNumber(candidates, jenisKeterwakilan, pilihanWilayah);
    setRegNumberPreview(previewNum);
  }, [candidates, jenisKeterwakilan, pilihanWilayah, dusun]);

  // Handle NIK Lookup in DPT
  const handleNikLookup = () => {
    const cleanNik = nik.trim();
    if (!cleanNik || cleanNik.length !== 16) {
      showToast('Masukkan 16 digit NIK untuk melacak!', 'error');
      return;
    }

    const matchedDpt = dpts.find((d) => d.nik === cleanNik);
    if (matchedDpt) {
      setNikFoundInDpt(matchedDpt);
      setNamaLengkap(matchedDpt.namaLengkap);
      setJenisKelamin(matchedDpt.jenisKelamin);
      setTempatLahir(matchedDpt.tempatLahir);
      setTanggalLahir(matchedDpt.tanggalLahir);
      setAlamat(matchedDpt.alamat);
      setRt(matchedDpt.rt);
      setRw(matchedDpt.rw);
      setDusun(matchedDpt.dusun);
      setNoHp(matchedDpt.noHp);
      showToast('Data berhasil dimuat dari database DPT!', 'success');
    } else {
      setNikFoundInDpt(null);
      showToast('NIK tidak terdaftar dalam DPT. Silakan input manual.', 'error');
    }
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isRegistrationOpen) {
      showToast('Masa pendaftaran calon telah ditutup!', 'error');
      return;
    }

    // NIK validation
    if (!nik || nik.length !== 16 || isNaN(Number(nik))) {
      showToast('NIK harus 16 digit angka!', 'error');
      return;
    }

    // Double registration check
    const isAlreadyCandidate = candidates.some((c) => c.nik === nik);
    if (isAlreadyCandidate) {
      showToast('NIK ini sudah terdaftar sebagai Calon BPD!', 'error');
      return;
    }

    // Gender check for Women representation
    if (jenisKeterwakilan === 'Keterwakilan Perempuan' && jenisKelamin !== 'P') {
      showToast('Keterwakilan Perempuan hanya dapat dipilih oleh calon perempuan.', 'error');
      return;
    }

    // Verification status calculation
    // Initial status is Belum Lengkap since they just registered and haven't verified checklist yet
    const statusVerifikasi = isAgeEligible ? 'Belum Lengkap' : 'TMS';
    const catatan = isAgeEligible ? '' : 'Tidak Memenuhi Syarat Usia (di bawah 20 tahun dan Belum Menikah).';

    // Generate real reg number
    const finalRegNum = generateRegNumber(candidates, jenisKeterwakilan, pilihanWilayah);

    const newCandidate: Candidate = {
      id: `cand-${Date.now()}`,
      noRegistrasi: finalRegNum,
      tanggalPendaftaran: todayStr,
      nik,
      namaLengkap: namaLengkap.trim(),
      jenisKelamin,
      tempatLahir,
      tanggalLahir,
      umur: computedAge,
      statusPernikahan,
      pendidikanTerakhir,
      pekerjaan: pekerjaan.trim() || 'Lainnya',
      alamat: alamat.trim(),
      rt,
      rw,
      dusun,
      noHp,
      jenisKeterwakilan,
      pilihanWilayah,
      statusVerifikasi,
      catatanPanitia: catatan,
      checklist: {
        ktp: false,
        kk: false,
        ijazah: false,
        aktaLahir: false,
        skck: false,
        suratSehat: false,
        persetujuanAtasan: 'Tidak Perlu',
        pasFoto: false,
        suratPernyataan: false,
        subPernyataan: {
          bertaqwa: false,
          pancasilaUudNkri: false,
          usiaNikah: false,
          bukanPerangkat: false,
          bukanLkd: false,
          bukanLsm: false,
          bersediaDicalonkan: false,
          wakilPenduduk: false,
          kenalKarakteristik: false,
          tidakPidana: false,
          sehatJasmaniRohani: false,
          maksTigaPeriode: false,
        },
      },
    };

    setCandidates([newCandidate, ...candidates]);
    showToast(`Pendaftaran berhasil! No. Registrasi: ${finalRegNum}`, 'success');

    // Reset Form
    setNik('');
    setNamaLengkap('');
    setJenisKelamin('L');
    setTempatLahir('');
    setTanggalLahir('');
    setStatusPernikahan('Belum Menikah');
    setPendidikanTerakhir('SLTA/Sederajat');
    setPekerjaan('');
    setAlamat('');
    setRt('01');
    setRw('01');
    setDusun('Kadus 1');
    setNoHp('');
    setJenisKeterwakilan('Keterwakilan Wilayah');
    setPilihanWilayah('Kadus 1');
    setNikFoundInDpt(null);

    // Redirect to list
    setActiveTab('bpd-daftar');
  };

  return (
    <div className="space-y-6" id="candidate-register-view">
      {/* Closed Banner */}
      {!isRegistrationOpen && (
        <div className="p-5 bg-rose-50 border border-rose-250 text-rose-800 rounded-2xl flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5 animate-bounce" />
          <div className="space-y-1">
            <h4 className="font-bold font-display">Masa Pendaftaran Telah Ditutup</h4>
            <p className="text-sm text-rose-700 leading-relaxed">
              Sesuai dengan Pengaturan Tahapan Sistem, masa registrasi calon anggota BPD telah berakhir. Pilihan tambah calon otomatis dinonaktifkan oleh sistem.
            </p>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Registration Form (Left) */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2 font-display">
              <UserPlus className="w-5 h-5 text-emerald-600 dark:text-emerald-450" />
              Formulir Pendaftaran Bakal Calon BPD
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Silakan isi formulir di bawah ini dengan lengkap dan jujur sesuai KTP asli calon.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* NIK with Lookup */}
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">NIK (Nomor Induk Kependudukan)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={16}
                  value={nik}
                  onChange={(e) => setNik(e.target.value.replace(/[^0-9]/g, ''))}
                  disabled={!isRegistrationOpen}
                  className="flex-1 px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-mono transition-all duration-200"
                  placeholder="Masukkan 16 digit NIK..."
                  required
                />
                <button
                  type="button"
                  onClick={handleNikLookup}
                  disabled={!isRegistrationOpen}
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-850 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all duration-200"
                >
                  <Search className="w-4 h-4 text-emerald-600" />
                  Lacak DPT
                </button>
              </div>
              {nikFoundInDpt && (
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-850 dark:text-emerald-400 text-xs rounded-xl border border-emerald-100 dark:border-emerald-900/40 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>NIK Terdaftar di DPT atas nama <strong>{nikFoundInDpt.namaLengkap}</strong> (Dusun {nikFoundInDpt.dusun})</span>
                </div>
              )}
            </div>

            {/* Nama Lengkap */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Nama Lengkap</label>
              <input
                type="text"
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                disabled={!isRegistrationOpen}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition-all duration-200"
                placeholder="Nama lengkap tanpa gelar..."
                required
              />
            </div>

            {/* Jenis Kelamin */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Jenis Kelamin</label>
              <select
                value={jenisKelamin}
                onChange={(e) => setJenisKelamin(e.target.value as 'L' | 'P')}
                disabled={!isRegistrationOpen}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer transition-all duration-200"
              >
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
            </div>

            {/* No HP */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Nomor HP / WhatsApp</label>
              <input
                type="tel"
                value={noHp}
                onChange={(e) => setNoHp(e.target.value.replace(/[^0-9]/g, ''))}
                disabled={!isRegistrationOpen}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-mono transition-all duration-200"
                placeholder="Contoh: 0812..."
              />
            </div>

            {/* Tempat Lahir */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Tempat Lahir</label>
              <input
                type="text"
                value={tempatLahir}
                onChange={(e) => setTempatLahir(e.target.value)}
                disabled={!isRegistrationOpen}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition-all duration-200"
                placeholder="Tempat lahir sesuai KTP..."
                required
              />
            </div>

            {/* Tanggal Lahir */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Tanggal Lahir</label>
              <input
                type="date"
                value={tanggalLahir}
                onChange={(e) => setTanggalLahir(e.target.value)}
                disabled={!isRegistrationOpen}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 font-mono transition-all duration-200"
                required
              />
            </div>

            {/* Status Pernikahan */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Status Pernikahan</label>
              <select
                value={statusPernikahan}
                onChange={(e) => setStatusPernikahan(e.target.value as any)}
                disabled={!isRegistrationOpen}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer transition-all duration-200"
              >
                <option value="Belum Menikah">Belum Menikah</option>
                <option value="Menikah">Menikah</option>
                <option value="Pernah Menikah">Pernah Menikah</option>
              </select>
            </div>

            {/* Pendidikan Terakhir */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Pendidikan Terakhir</label>
              <select
                value={pendidikanTerakhir}
                onChange={(e) => setPendidikanTerakhir(e.target.value as any)}
                disabled={!isRegistrationOpen}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer transition-all duration-200"
              >
                <option value="SLTP/Sederajat">SLTP / Sederajat (Sesuai Syarat Minimal)</option>
                <option value="SLTA/Sederajat">SLTA / Sederajat</option>
                <option value="D1/D2/D3">Diploma (D1/D2/D3)</option>
                <option value="S1">Sarjana (S1)</option>
                <option value="S2/S3">Pascasarjana (S2/S3)</option>
              </select>
            </div>

            {/* Pekerjaan */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Pekerjaan</label>
              <input
                type="text"
                value={pekerjaan}
                onChange={(e) => setPekerjaan(e.target.value)}
                disabled={!isRegistrationOpen}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition-all duration-200"
                placeholder="Contoh: Wiraswasta, Guru, Tani..."
                required
              />
            </div>

            {/* Dusun Domisili */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Dusun Domisili</label>
              <select
                value={dusun}
                onChange={(e) => setDusun(e.target.value as any)}
                disabled={!isRegistrationOpen}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer transition-all duration-200"
              >
                <option value="Kadus 1">Kadus 1</option>
                <option value="Kadus 2">Kadus 2</option>
                <option value="Kadus 3">Kadus 3</option>
                <option value="Kadus 4">Kadus 4</option>
              </select>
            </div>

            {/* RT & RW */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">RT</label>
                <input
                  type="text"
                  maxLength={3}
                  value={rt}
                  onChange={(e) => setRt(e.target.value.padStart(2, '0').slice(-3))}
                  disabled={!isRegistrationOpen}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 text-center font-mono transition-all duration-200"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">RW</label>
                <input
                  type="text"
                  maxLength={3}
                  value={rw}
                  onChange={(e) => setRw(e.target.value.padStart(2, '0').slice(-3))}
                  disabled={!isRegistrationOpen}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 text-center font-mono transition-all duration-200"
                  required
                />
              </div>
            </div>

            {/* Alamat Rumah Lengkap */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Alamat Rumah Lengkap</label>
              <textarea
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                disabled={!isRegistrationOpen}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
                placeholder="Kampung, gang, nomor rumah..."
                rows={2}
                required
              />
            </div>
          </div>

          {/* Keterwakilan Section */}
          <div className="p-5 bg-emerald-50/40 dark:bg-emerald-950/15 border border-emerald-100 dark:border-emerald-900/40 rounded-2xl space-y-4">
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest block font-display">Kategori Keterwakilan Anggota BPD</span>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Jenis Keterwakilan</label>
                <select
                  value={jenisKeterwakilan}
                  onChange={(e) => setJenisKeterwakilan(e.target.value as any)}
                  disabled={!isRegistrationOpen}
                  className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer transition-all"
                >
                  <option value="Keterwakilan Wilayah">1. Keterwakilan Wilayah</option>
                  <option value="Keterwakilan Perempuan">2. Keterwakilan Perempuan</option>
                </select>
              </div>

              {jenisKeterwakilan === 'Keterwakilan Wilayah' ? (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Wilayah Keterwakilan (Dusun)</label>
                  <select
                    value={pilihanWilayah || ''}
                    onChange={(e) => setPilihanWilayah(e.target.value as any)}
                    disabled={!isRegistrationOpen}
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer transition-all"
                  >
                    <option value="Kadus 1">Kadus 1</option>
                    <option value="Kadus 2">Kadus 2</option>
                    <option value="Kadus 3">Kadus 3</option>
                    <option value="Kadus 4">Kadus 4</option>
                  </select>
                </div>
              ) : (
                <div className="space-y-1 opacity-60">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Wilayah Keterwakilan</label>
                  <input
                    type="text"
                    value="Bukan Wilayah (Perempuan)"
                    disabled
                    className="w-full px-3.5 py-2 text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 cursor-not-allowed"
                  />
                </div>
              )}
            </div>

            {/* Validation for female choice */}
            {jenisKeterwakilan === 'Keterwakilan Perempuan' && jenisKelamin !== 'P' && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4.5 h-4.5 text-rose-600 shrink-0" />
                <span><strong>Peringatan:</strong> Keterwakilan Perempuan hanya dapat dipilih oleh calon perempuan. Silakan ganti Jenis Kelamin menjadi Perempuan atau ubah Kategori Keterwakilan.</span>
              </div>
            )}
          </div>

          {/* Form Submit Button */}
          {isRegistrationOpen && (
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-550 dark:bg-emerald-650 dark:hover:bg-emerald-550 active:scale-[0.98] text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                id="btn-register-submit"
              >
                <UserPlus className="w-5 h-5" />
                Daftarkan Bakal Calon Anggota BPD
              </button>
            </div>
          )}
        </form>

        {/* Real-time Eligibility & Number Generation Live Preview (Right) */}
        <div className="space-y-6">
          {/* Automatic ID Display Box */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white p-6 rounded-2xl border border-slate-800 shadow-md relative overflow-hidden">
            <div className="space-y-1 z-10 relative">
              <span className="text-[10px] font-black tracking-widest text-emerald-400 uppercase">PRATINJAU NOMOR REGISTRASI</span>
              <h4 className="text-2xl font-black font-mono text-emerald-400 tracking-tight select-all">
                {regNumberPreview || 'BPD-XXXX-2026-XXX'}
              </h4>
              <p className="text-[10px] text-slate-400 leading-normal pt-1.5 border-t border-slate-800/60 mt-2">
                Dihasilkan otomatis berdasarkan kategori {jenisKeterwakilan === 'Keterwakilan Wilayah' ? `Wilayah (${pilihanWilayah})` : 'Perempuan'} dan berjalan runtut sesuai nomor antrean.
              </p>
            </div>
            <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 text-slate-800/20 select-none">
              <CalendarDays className="w-24 h-24 stroke-1" />
            </div>
          </div>

          {/* Live Age & Eligibility Checker Panel */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm transition-all duration-200 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-450" />
              <h4 className="font-bold text-slate-800 dark:text-white text-sm font-display">Validasi Umur & Status Nikah</h4>
            </div>

            <div className="space-y-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Umur Terhitung:</span>
                <span className="font-extrabold text-slate-950 dark:text-white text-base font-mono">
                  {tanggalLahir ? `${computedAge} Tahun` : '-'}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Status Pernikahan:</span>
                <span className="font-bold text-slate-800 dark:text-slate-300">
                  {statusPernikahan}
                </span>
              </div>

              {/* Warning/Success notice */}
              {tanggalLahir && (
                isAgeEligible ? (
                  <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40 text-xs rounded-xl flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Memenuhi Syarat Usia</p>
                      <p className="text-[10px] text-emerald-700 dark:text-emerald-500 mt-0.5 font-sans">Berusia minimal 20 tahun atau sudah/pernah menikah.</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-400 border border-red-200 dark:border-red-900/40 text-xs rounded-xl flex items-start gap-2.5 animate-pulse">
                    <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold">Tidak Memenuhi Syarat Usia</p>
                      <p className="text-[10px] text-red-700 dark:text-red-500 mt-0.5">Calon berada di bawah 20 tahun dan berstatus Belum Menikah. Pendaftaran akan ditandai dengan status akhir TMS.</p>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Quick instructions panel */}
          <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-850 space-y-2.5">
            <h5 className="font-bold text-xs text-slate-700 dark:text-slate-300 font-display">Tahapan Setelah Pendaftaran:</h5>
            <ol className="list-decimal pl-4 text-[11px] text-slate-400 dark:text-slate-500 space-y-1.5 leading-relaxed">
              <li>Menerima Nomor Registrasi dan mencetak Tanda Terima Bukti Pendaftaran.</li>
              <li>Menyerahkan berkas fisik administratif ke Sekretariat Panitia.</li>
              <li>Verifikator melakukan pengecekan kelengkapan berkas fisik pada modul <strong>Verifikasi Berkas</strong>.</li>
              <li>Penetapan bakal calon terpilih dalam Rapat Pleno Panitia.</li>
            </ol>
          </div>
        </div>

      </div>
    </div>
  );
}
