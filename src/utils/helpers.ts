import { Candidate, Dpt } from '../types';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';

// 1. Calculate Age
export function calculateAge(birthDateString: string): number {
  if (!birthDateString) return 0;
  const today = new Date();
  const birthDate = new Date(birthDateString);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

// 2. Check Age & Marital Eligibility
export function checkAgeEligibility(
  birthDateString: string,
  statusPernikahan: 'Belum Menikah' | 'Menikah' | 'Pernah Menikah'
): { eligible: boolean; age: number } {
  const age = calculateAge(birthDateString);
  const eligible = age >= 20 || statusPernikahan === 'Menikah' || statusPernikahan === 'Pernah Menikah';
  return { eligible, age };
}

// 3. Generate Automatic Registration Number
export function generateRegNumber(
  candidates: Candidate[],
  jenisKeterwakilan: 'Keterwakilan Wilayah' | 'Keterwakilan Perempuan',
  wilayah: 'Kadus 1' | 'Kadus 2' | 'Kadus 3' | 'Kadus 4' | null
): string {
  const year = '2026';
  if (jenisKeterwakilan === 'Keterwakilan Perempuan') {
    const prefix = `BPD-P-${year}-`;
    const filtered = candidates.filter((c) => c.noRegistrasi.startsWith(prefix));
    let maxNum = 0;
    filtered.forEach((c) => {
      const parts = c.noRegistrasi.split('-');
      const num = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    });
    return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
  } else {
    let code = 'KD1';
    if (wilayah === 'Kadus 2') code = 'KD2';
    else if (wilayah === 'Kadus 3') code = 'KD3';
    else if (wilayah === 'Kadus 4') code = 'KD4';

    const prefix = `BPD-${code}-${year}-`;
    const filtered = candidates.filter((c) => c.noRegistrasi.startsWith(prefix));
    let maxNum = 0;
    filtered.forEach((c) => {
      const parts = c.noRegistrasi.split('-');
      const num = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    });
    return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
  }
}

// 4. Excel Helper functions
export function exportDptToExcel(data: Dpt[], fileName = 'DATA_DPT_DESA_WARGALUYU') {
  const preparedData = data.map((item, idx) => ({
    No: idx + 1,
    NIK: item.nik,
    'Nama Lengkap': item.namaLengkap,
    'Jenis Kelamin': item.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan',
    'Tempat Lahir': item.tempatLahir,
    'Tanggal Lahir': item.tanggalLahir,
    Alamat: item.alamat,
    RT: item.rt,
    RW: item.rw,
    Dusun: item.dusun,
    'No HP': item.noHp,
  }));

  const worksheet = XLSX.utils.json_to_sheet(preparedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Daftar DPT');
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
}

export function exportCandidatesToExcel(data: Candidate[], fileName = 'DATA_CALON_BPD_WARGALUYU') {
  const preparedData = data.map((item, idx) => ({
    No: idx + 1,
    'No Registrasi': item.noRegistrasi,
    'Tanggal Daftar': item.tanggalPendaftaran,
    NIK: item.nik,
    'Nama Lengkap': item.namaLengkap,
    'Jenis Kelamin': item.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan',
    'Tempat Lahir': item.tempatLahir,
    'Tanggal Lahir': item.tanggalLahir,
    Umur: item.umur,
    'Status Pernikahan': item.statusPernikahan,
    'Pendidikan Terakhir': item.pendidikanTerakhir,
    Pekerjaan: item.pekerjaan,
    Alamat: item.alamat,
    RT: item.rt,
    RW: item.rw,
    Dusun: item.dusun,
    'No HP': item.noHp,
    'Jenis Keterwakilan': item.jenisKeterwakilan,
    'Pilihan Wilayah': item.pilihanWilayah || '-',
    'Status Verifikasi': item.statusVerifikasi,
    'Catatan Panitia': item.catatanPanitia || '-',
  }));

  const worksheet = XLSX.utils.json_to_sheet(preparedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Calon Anggota BPD');
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
}

// 5. PDF generation wrapper with official village letterhead (Custom F4 Size: 215mm x 330mm)
export function drawKopSurat(doc: jsPDF, title: string) {
  const centerX = 107.5; // Centered exactly on 215mm F4 width
  const lineRight = 200;  // Balanced right edge (15mm left/right margins)

  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text('PEMERINTAH KABUPATEN BANDUNG', centerX, 14, { align: 'center' });
  doc.text('KECAMATAN ARJASARI', centerX, 20, { align: 'center' });
  doc.text('DESA WARGALUYU', centerX, 26, { align: 'center' });
  
  doc.setFontSize(15);
  doc.text('PANITIA PEMILIHAN ANGGOTA BPD', centerX, 33, { align: 'center' });
  
  doc.setFont('times', 'normal');
  doc.setFontSize(9.5);
  doc.text('Alamat: Jl. M. Adhikarta No. 86 Kode Pos 40379', centerX, 39, { align: 'center' });
  
  // Double classic Kop Surat separator line
  doc.setLineWidth(0.8);
  doc.line(15, 42, lineRight, 42);
  doc.setLineWidth(0.2);
  doc.line(15, 43.2, lineRight, 43.2);

  // Document Title
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.text('PEMILIHAN ANGGOTA BPD DESA WARGALUYU', centerX, 50, { align: 'center' });
  doc.text('PERIODE 2026-2034', centerX, 55, { align: 'center' });

  doc.setFontSize(12);
  doc.text(title.toUpperCase(), centerX, 63, { align: 'center' });
  // Dynamic line below sub-heading
  doc.line(centerX - 45, 65, centerX + 45, 65); // Title line
}

// Generate single candidate Registration Proof PDF
export function generateBuktiPendaftaranPDF(candidate: Candidate) {
  const doc = new jsPDF('p', 'mm', [215, 330]);
  drawKopSurat(doc, 'TANDA BUKTI PENDAFTARAN BAKAL CALON');

  doc.setFont('times', 'normal');
  doc.setFontSize(11);

  let startY = 70;
  const lineSpacing = 8;
  const col1 = 20;
  const col2 = 65;

  doc.text(`Telah diterima berkas pendaftaran bakal calon anggota BPD dengan rincian berikut:`, col1, startY);
  startY += 10;

  const dataFields = [
    { label: 'Nomor Registrasi', val: candidate.noRegistrasi, bold: true },
    { label: 'Tanggal Pendaftaran', val: candidate.tanggalPendaftaran, bold: false },
    { label: 'NIK', val: candidate.nik, bold: false },
    { label: 'Nama Lengkap', val: candidate.namaLengkap, bold: true },
    { label: 'Jenis Kelamin', val: candidate.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan', bold: false },
    { label: 'Tempat, Tanggal Lahir', val: `${candidate.tempatLahir}, ${candidate.tanggalLahir}`, bold: false },
    { label: 'Umur', val: `${candidate.umur} Tahun`, bold: false },
    { label: 'Status Pernikahan', val: candidate.statusPernikahan, bold: false },
    { label: 'Pendidikan Terakhir', val: candidate.pendidikanTerakhir, bold: false },
    { label: 'Pekerjaan', val: candidate.pekerjaan, bold: false },
    { label: 'Alamat Lengkap', val: `${candidate.alamat}, RT ${candidate.rt} / RW ${candidate.rw}`, bold: false },
    { label: 'Dusun / Wilayah', val: candidate.dusun, bold: false },
    { label: 'Nomor Telepon/HP', val: candidate.noHp, bold: false },
    { label: 'Kategori Keterwakilan', val: candidate.jenisKeterwakilan, bold: true },
    { label: 'Wilayah Keterwakilan', val: candidate.pilihanWilayah || 'Keterwakilan Perempuan', bold: false },
    { label: 'Status Berkas Fisik', val: candidate.statusVerifikasi, bold: true },
  ];

  dataFields.forEach((field) => {
    doc.setFont('times', 'bold');
    doc.text(field.label, col1, startY);
    doc.setFont('times', 'normal');
    doc.text(':', col2 - 3, startY);
    
    if (field.bold) {
      doc.setFont('times', 'bold');
    }
    doc.text(String(field.val), col2, startY);
    doc.setFont('times', 'normal');
    
    startY += lineSpacing;
  });

  startY += 10;
  doc.text('Tanda terima ini merupakan bukti sah pendaftaran tahap penjaringan bakal calon anggota BPD.', col1, startY);
  startY += 5;
  doc.text('Keputusan verifikasi akhir berkas akan diumumkan sesuai dengan tahapan yang telah ditetapkan.', col1, startY);

  startY += 20;
  // Signatures
  doc.text('Pendaftar,', 40, startY, { align: 'center' });
  doc.text('Panitia Penjaringan BPD,', 150, startY, { align: 'center' });

  startY += 25;
  doc.setFont('times', 'bold');
  doc.text(candidate.namaLengkap, 40, startY, { align: 'center' });
  doc.text('(____________________)', 150, startY, { align: 'center' });

  doc.save(`Bukti_Pendaftaran_${candidate.noRegistrasi}.pdf`);
}

// Generate single receipt of documents PDF
export function generateTandaTerimaBerkasPDF(candidate: Candidate) {
  const doc = new jsPDF('p', 'mm', [215, 330]);
  drawKopSurat(doc, 'TANDA TERIMA BERKAS FISIK CALON');

  doc.setFont('times', 'normal');
  doc.setFontSize(11);

  let startY = 70;
  doc.text(`Tanda Terima Berkas Fisik Pendaftaran BPD atas nama:`, 20, startY);
  startY += 10;

  doc.setFont('times', 'bold');
  doc.text(`Nama Calon      : ${candidate.namaLengkap}`, 25, startY);
  startY += 6;
  doc.text(`No. Registrasi  : ${candidate.noRegistrasi}`, 25, startY);
  startY += 6;
  doc.text(`Keterwakilan    : ${candidate.jenisKeterwakilan} ${candidate.pilihanWilayah ? `(${candidate.pilihanWilayah})` : ''}`, 25, startY);
  startY += 10;

  doc.setFont('times', 'bold');
  doc.text('DAFTAR KELENGKAPAN BERKAS PERSYARATAN', 20, startY, { align: 'left' });
  startY += 8;

  doc.setFont('times', 'normal');
  const items = [
    { label: 'A. Fotocopy KTP (asli diperlihatkan)', val: candidate.checklist.ktp ? 'ADA' : 'TIDAK ADA' },
    { label: 'B. Fotocopy Kartu Keluarga (sudah barcode)', val: candidate.checklist.kk ? 'ADA' : 'TIDAK ADA' },
    { label: 'C. Fotocopy Ijazah terakhir dilegalisir', val: candidate.checklist.ijazah ? 'ADA' : 'TIDAK ADA' },
    { label: 'D. Fotocopy Akta Kelahiran dilegalisir', val: candidate.checklist.aktaLahir ? 'ADA' : 'TIDAK ADA' },
    { label: 'E. SKCK asli yang masih berlaku', val: candidate.checklist.skck ? 'ADA' : 'TIDAK ADA' },
    { label: 'F. Surat Keterangan Sehat dan Bebas Narkoba', val: candidate.checklist.suratSehat ? 'ADA' : 'TIDAK ADA' },
    { label: 'G. Surat Persetujuan Atasan (PNS/TNI/POLRI)', val: candidate.checklist.persetujuanAtasan === 'Ya' ? 'ADA' : 'TIDAK DIPERLUKAN' },
    { label: 'H. Pas Foto Berwarna 4x6 Latar Merah (3 Lembar)', val: candidate.checklist.pasFoto ? 'ADA' : 'TIDAK ADA' },
    { label: 'I. Surat Pernyataan (12 Poin Integritas)', val: candidate.checklist.suratPernyataan ? 'LENGKAP' : 'BELUM LENGKAP' },
  ];

  doc.setFontSize(10);
  items.forEach((item) => {
    doc.text(item.label, 25, startY);
    doc.setFont('times', 'bold');
    doc.text(item.val, 160, startY, { align: 'right' });
    doc.setFont('times', 'normal');
    startY += 6;
  });

  startY += 8;
  doc.setFontSize(11);
  doc.setFont('times', 'bold');
  doc.text(`STATUS VERIFIKASI BERKAS: ${candidate.statusVerifikasi.toUpperCase()}`, 20, startY);
  doc.setFont('times', 'normal');

  if (candidate.catatanPanitia) {
    startY += 6;
    doc.text(`Catatan Panitia: ${candidate.catatanPanitia}`, 20, startY);
  }

  startY += 20;
  doc.text('Penerima / Panitia,', 150, startY, { align: 'center' });
  startY += 25;
  doc.text('(____________________)', 150, startY, { align: 'center' });

  doc.save(`Tanda_Terima_Berkas_${candidate.noRegistrasi}.pdf`);
}

// Generate reports PDF
export function generateReportsPDF(title: string, candidates: Candidate[], headers: string[]) {
  const doc = new jsPDF('p', 'mm', [215, 330]);
  drawKopSurat(doc, title);

  doc.setFont('times', 'normal');
  doc.setFontSize(10);

  let startY = 70;
  
  // Create a beautiful custom table
  // Headers
  doc.setFillColor(230, 242, 230); // light green background for table headers
  doc.rect(15, startY, 180, 8, 'F');
  doc.setFont('times', 'bold');
  
  // Custom spacing
  const colX = [15, 23, 58, 88, 110, 140, 170];
  doc.text('No', colX[0] + 1, startY + 6);
  doc.text('No Reg', colX[1] + 1, startY + 6);
  doc.text('Nama Lengkap', colX[2] + 1, startY + 6);
  doc.text('L/P', colX[3] + 1, startY + 6);
  doc.text('Wilayah/Keterwakilan', colX[4] + 1, startY + 6);
  doc.text('Pendidikan', colX[5] + 1, startY + 6);
  doc.text('Status', colX[6] + 1, startY + 6);

  doc.line(15, startY, 195, startY);
  doc.line(15, startY + 8, 195, startY + 8);

  startY += 8;
  doc.setFont('times', 'normal');

  candidates.forEach((c, idx) => {
    if (startY > 270) {
      doc.addPage();
      drawKopSurat(doc, title);
      startY = 70;
      doc.setFillColor(230, 242, 230);
      doc.rect(15, startY, 180, 8, 'F');
      doc.setFont('times', 'bold');
      doc.text('No', colX[0] + 1, startY + 6);
      doc.text('No Reg', colX[1] + 1, startY + 6);
      doc.text('Nama Lengkap', colX[2] + 1, startY + 6);
      doc.text('L/P', colX[3] + 1, startY + 6);
      doc.text('Wilayah/Keterwakilan', colX[4] + 1, startY + 6);
      doc.text('Pendidikan', colX[5] + 1, startY + 6);
      doc.text('Status', colX[6] + 1, startY + 6);
      doc.line(15, startY, 195, startY);
      doc.line(15, startY + 8, 195, startY + 8);
      startY += 8;
      doc.setFont('times', 'normal');
    }

    doc.text(String(idx + 1), colX[0] + 1, startY + 6);
    doc.text(c.noRegistrasi, colX[1] + 1, startY + 6);
    doc.text(c.namaLengkap, colX[2] + 1, startY + 6);
    doc.text(c.jenisKelamin, colX[3] + 1, startY + 6);
    doc.text(c.pilihanWilayah || 'Perempuan', colX[4] + 1, startY + 6);
    doc.text(c.pendidikanTerakhir, colX[5] + 1, startY + 6);
    doc.setFont('times', 'bold');
    doc.text(c.statusVerifikasi, colX[6] + 1, startY + 6);
    doc.setFont('times', 'normal');

    doc.line(15, startY + 8, 195, startY + 8);
    startY += 8;
  });

  startY += 15;
  if (startY > 260) {
    doc.addPage();
    drawKopSurat(doc, title);
    startY = 70;
  }

  doc.setFont('times', 'normal');
  doc.text('Wargaluyu, ' + new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }), 140, startY);
  startY += 6;
  doc.text('Ketua Panitia Penjaringan BPD,', 140, startY);
  startY += 25;
  doc.setFont('times', 'bold');
  doc.text('(__________________________)', 140, startY);

  doc.save(`${title.replace(/\s+/g, '_')}.pdf`);
}

// Generate Berita Acara Verifikasi PDF
export function generateBeritaAcaraVerifikasiPDF(candidates: Candidate[]) {
  const doc = new jsPDF('p', 'mm', [215, 330]);
  drawKopSurat(doc, 'BERITA ACARA HASIL VERIFIKASI BERKAS');

  doc.setFont('times', 'normal');
  doc.setFontSize(11);

  let startY = 70;
  const col1 = 15;

  const textParagraphs = [
    'Pada hari ini, Kamis tanggal Dua Puluh Lima bulan Juni tahun Dua Ribu Dua Puluh Enam, bertempat di Sekretariat Panitia Pemilihan Anggota BPD Desa Wargaluyu, Panitia telah melakukan rapat pleno verifikasi kelengkapan berkas fisik persyaratan administrasi bakal calon Anggota BPD Desa Wargaluyu periode keanggotaan 2026-2034.',
    'Berdasarkan hasil penelitian administrasi dan kelengkapan berkas fisik serta kesesuaian berkas dengan peraturan perundang-undangan yang berlaku, diperoleh rincian rekapitulasi sebagai berikut:',
  ];

  textParagraphs.forEach((p) => {
    const splitText = doc.splitTextToSize(p, 180);
    doc.text(splitText, col1, startY);
    startY += splitText.length * 5 + 3;
  });

  // Small stats block
  const total = candidates.length;
  const verified = candidates.filter(c => c.statusVerifikasi === 'Terverifikasi').length;
  const tms = candidates.filter(c => c.statusVerifikasi === 'TMS').length;
  const incomplete = candidates.filter(c => c.statusVerifikasi === 'Belum Lengkap').length;
  const complete = candidates.filter(c => c.statusVerifikasi === 'Lengkap').length;

  doc.setFont('times', 'bold');
  doc.text(`1. Total Bakal Calon Terdaftar : ${total} Orang`, col1 + 10, startY); startY += 6;
  doc.text(`2. Calon Lolos / Terverifikasi  : ${verified} Orang`, col1 + 10, startY); startY += 6;
  doc.text(`3. Calon Tidak Memenuhi Syarat : ${tms} Orang`, col1 + 10, startY); startY += 6;
  doc.text(`4. Berkas Belum Lengkap        : ${incomplete} Orang`, col1 + 10, startY); startY += 6;
  doc.text(`5. Berkas Lengkap (Menunggu)    : ${complete} Orang`, col1 + 10, startY); startY += 10;

  doc.setFont('times', 'normal');
  const closureText = 'Demikian Berita Acara ini dibuat dengan sebenar-benarnya untuk dipergunakan sebagaimana mestinya dan menjadi bahan pertimbangan dalam penetapan Calon Anggota BPD Desa Wargaluyu Periode 2026-2034.';
  const splitClosure = doc.splitTextToSize(closureText, 180);
  doc.text(splitClosure, col1, startY);

  startY += splitClosure.length * 5 + 15;
  if (startY > 250) {
    doc.addPage();
    drawKopSurat(doc, 'BERITA ACARA HASIL VERIFIKASI BERKAS');
    startY = 70;
  }

  doc.text('PANITIA PENJARINGAN ANGGOTA BPD DESA WARGALUYU', 105, startY, { align: 'center' });
  startY += 15;

  doc.text('Ketua Panitia,', 40, startY, { align: 'center' });
  doc.text('Sekretaris,', 150, startY, { align: 'center' });

  startY += 25;
  doc.setFont('times', 'bold');
  doc.text('__________________', 40, startY, { align: 'center' });
  doc.text('__________________', 150, startY, { align: 'center' });

  doc.save('Berita_Acara_Verifikasi_BPD_Wargaluyu.pdf');
}
