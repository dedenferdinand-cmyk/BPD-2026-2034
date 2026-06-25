export interface Dpt {
  id: string;
  nik: string;
  namaLengkap: string;
  jenisKelamin: 'L' | 'P';
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  rt: string;
  rw: string;
  dusun: 'Kadus 1' | 'Kadus 2' | 'Kadus 3' | 'Kadus 4';
  noHp: string;
  createdAt: string;
}

export interface Candidate {
  id: string;
  noRegistrasi: string;
  tanggalPendaftaran: string;
  nik: string;
  namaLengkap: string;
  jenisKelamin: 'L' | 'P';
  tempatLahir: string;
  tanggalLahir: string;
  umur: number;
  statusPernikahan: 'Belum Menikah' | 'Menikah' | 'Pernah Menikah';
  pendidikanTerakhir: 'SLTP/Sederajat' | 'SLTA/Sederajat' | 'D1/D2/D3' | 'S1' | 'S2/S3';
  pekerjaan: string;
  alamat: string;
  rt: string;
  rw: string;
  dusun: 'Kadus 1' | 'Kadus 2' | 'Kadus 3' | 'Kadus 4';
  noHp: string;
  jenisKeterwakilan: 'Keterwakilan Wilayah' | 'Keterwakilan Perempuan';
  pilihanWilayah: 'Kadus 1' | 'Kadus 2' | 'Kadus 3' | 'Kadus 4' | null;
  statusVerifikasi: 'Belum Lengkap' | 'Lengkap' | 'Terverifikasi' | 'TMS';
  catatanPanitia: string;
  checklist: CandidateChecklist;
}

export interface CandidateChecklist {
  ktp: boolean;
  kk: boolean;
  ijazah: boolean;
  aktaLahir: boolean;
  skck: boolean;
  suratSehat: boolean;
  persetujuanAtasan: 'Ya' | 'Tidak Perlu';
  pasFoto: boolean;
  suratPernyataan: boolean; // Main indicator
  subPernyataan: {
    bertaqwa: boolean;
    pancasilaUudNkri: boolean;
    usiaNikah: boolean;
    bukanPerangkat: boolean;
    bukanLkd: boolean;
    bukanLsm: boolean;
    bersediaDicalonkan: boolean;
    wakilPenduduk: boolean;
    kenalKarakteristik: boolean;
    tidakPidana: boolean;
    sehatJasmaniRohani: boolean;
    maksTigaPeriode: boolean;
  };
}

export interface SystemSettings {
  tanggalMulai: string;
  tanggalSelesai: string;
  tanggalVerifikasi: string;
  tanggalPenetapan: string;
}

export type ActiveTab =
  | 'dashboard'
  | 'dpt-pemilih'
  | 'bpd-pendaftaran'
  | 'bpd-daftar'
  | 'bpd-verifikasi'
  | 'laporan'
  | 'cetak-dokumen'
  | 'backup-restore'
  | 'pengaturan';
