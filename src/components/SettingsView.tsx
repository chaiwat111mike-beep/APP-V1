import React, { useState } from 'react';
import {
  Settings,
  Building2,
  Phone,
  Mail,
  MapPin,
  FileText,
  CreditCard,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Database,
  Cloud,
  Save,
  RotateCcw,
  Sparkles,
  FileSpreadsheet,
  History,
  ExternalLink,
  Users,
  Wrench,
  Plus,
  Trash2,
  DollarSign,
  Download,
  Upload,
  FileDown,
  AlertTriangle,
  KeyRound,
  Edit2,
  Car,
  Layers,
  HelpCircle,
  Hash
} from 'lucide-react';
import { useGarage } from '../context/GarageContext';
import { GarageProfile, LaborServiceItem, ServiceBay } from '../types';
import { initialStandardLaborPresets } from '../data/initialData';
import { GarageLogo } from './GarageLogo';
import { PromptPayQRCard } from './PromptPayQRCard';
import { MechanicManagerModal } from './MechanicManagerModal';
import { downloadCsvFile } from '../services/googleSheetsService';
import { generateAutoJobNo } from '../utils/jobCalculator';

const THAI_BANKS = [
  'ธนาคารกสิกรไทย (KBANK)',
  'ธนาคารไทยพาณิชย์ (SCB)',
  'ธนาคารกรุงไทย (KTB)',
  'ธนาคารกรุงเทพ (BBL)',
  'ธนาคารทหารไทยธนชาต (ttb)',
  'ธนาคารกรุงศรีอยุธยา (BAY)',
  'ธนาคารออมสิน (GSB)',
  'ธนาคารเพื่อการเกษตรและสหกรณ์การเกษตร (ธ.ก.ส.)',
  'ธนาคารเกียรตินาคินภัทร (KKP)',
  'ธนาคารซีไอเอ็มบี ไทย (CIMBT)',
  'ธนาคารทิสโก้ (TISCO)',
  'พร้อมเพย์ / กระเป๋าเงินอิเล็กทรอนิกส์ (e-Wallet)'
];

const BAY_TYPE_OPTIONS: { id: ServiceBay['type']; label: string }[] = [
  { id: 'quick_service', label: 'งานเช็คระยะด่วน / เปลี่ยนถ่ายของเหลว' },
  { id: 'suspension', label: 'ช่วงล่าง & ระบบเบรก' },
  { id: 'engine', label: 'เครื่องยนต์ & ระบบส่งกำลัง' },
  { id: 'alignment', label: 'ตั้งศูนย์ถ่วงล้อ & ยาง' },
  { id: 'general', label: 'งานซ่อมบำรุงทั่วไป' },
];

export const SettingsView: React.FC = () => {
  const {
    garageProfile,
    updateGarageProfile,
    syncStatus,
    mechanics,
    jobOrders,
    spareParts,
    customers,
    serviceBays,
    addServiceBay,
    updateServiceBay,
    deleteServiceBay,
    updateBayStatus,
    exportDatabaseJson,
    importDatabaseJson,
    resetToDefaultData
  } = useGarage();

  const [activeTab, setActiveTab] = useState<
    'profile' | 'documents' | 'payment' | 'labor' | 'bays' | 'staff' | 'data'
  >('profile');

  const [isMechanicModalOpen, setIsMechanicModalOpen] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Master Form Data
  const [formData, setFormData] = useState<GarageProfile>({
    name: garageProfile.name || 'อู่สงกรานต์ (ช่างไมค์)',
    garageName: garageProfile.garageName || 'อู่สงกรานต์ (ช่างไมค์) ศูนย์บริการและซ่อมบำรุงรถยนต์',
    tagline: garageProfile.tagline || 'บริการซ่อมเครื่องยนต์ ช่วงล่าง แอร์ เบรก คลัตช์ เช็คระยะ & อะไหล่คุณภาพมาตรฐาน',
    phone: garageProfile.phone || '061-069-2036',
    mechanicPhone: garageProfile.mechanicPhone || '061-069-2036',
    mechanicName: garageProfile.mechanicName || 'ช่างสงกรานต์ สมบูรณ์ (ช่างใหญ่)',
    lineId: garageProfile.lineId || 'chaiwatmike',
    lineDirectUrl: garageProfile.lineDirectUrl || 'https://line.me/ti/p/~chaiwatmike',
    email: garageProfile.email || 'chaiwat111mike@gmail.com',
    address: garageProfile.address || '121/1 หมู่.2 ต.แม่งอน อ.ฝาง จ.เชียงใหม่ 50320',
    taxId: garageProfile.taxId || '1500900176249',
    vatPercent: garageProfile.vatPercent ?? 0,
    promptPayId: garageProfile.promptPayId || '0610692036',
    promptPayType: garageProfile.promptPayType || 'phone',
    bankName: garageProfile.bankName || 'ธนาคารกสิกรไทย (KBANK)',
    bankAccount: garageProfile.bankAccount || '103-2-19120-5 กสิกร',
    bankAccountNumber: garageProfile.bankAccountNumber || '103-2-19120-5',
    bankAccountName: garageProfile.bankAccountName || 'นายชัยวัฒน์ วงค์ตา',
    firebaseDbName: garageProfile.firebaseDbName || 'Songkarn-v1',
    logoText: garageProfile.logoText || 'อู่สงกรานต์ ช่างไมค์',
    terms: garageProfile.terms || 'รับประกันงานซ่อม/อะไหล่แท้ 3 เดือน หรือ 10000 กม. (อย่างใดอย่างหนึ่งถึงก่อน) รับประกันตามเงื่อนไขของผู้ผลิต(เท่านั้น)',
    warrantyTerms: garageProfile.warrantyTerms || 'รับประกันงานซ่อม/อะไหล่แท้ 3 เดือน หรือ 10000 กม. (อย่างใดอย่างหนึ่งถึงก่อน) รับประกันตามเงื่อนไขของผู้ผลิต(เท่านั้น)',
    logoImage: garageProfile.logoImage || '',
    jobNoPrefix: garageProfile.jobNoPrefix || 'JOB',
    jobNoFormat: garageProfile.jobNoFormat || 'monthly',
    googleSheetsId: garageProfile.googleSheetsId || '1XIH-RiKcciGRgWwNgQQ7ECsqnmMOX5pZNEAheJrtrYA',
    autoSyncGoogleSheets: garageProfile.autoSyncGoogleSheets ?? true,
    defaultLaborFee: garageProfile.defaultLaborFee ?? 400,
    standardLaborPresets: garageProfile.standardLaborPresets && garageProfile.standardLaborPresets.length > 0 
      ? garageProfile.standardLaborPresets 
      : initialStandardLaborPresets,
  });

  const [presetList, setPresetList] = useState<LaborServiceItem[]>(
    garageProfile.standardLaborPresets && garageProfile.standardLaborPresets.length > 0
      ? garageProfile.standardLaborPresets
      : initialStandardLaborPresets
  );
  const [newPresetTitle, setNewPresetTitle] = useState('');
  const [newPresetFee, setNewPresetFee] = useState<string>('');

  // Quick Service Bay addition inside settings
  const [newBayName, setNewBayName] = useState('');
  const [newBayType, setNewBayType] = useState<ServiceBay['type']>('general');
  const [editingBayId, setEditingBayId] = useState<string | null>(null);
  const [editingBayName, setEditingBayName] = useState('');
  const [editingBayType, setEditingBayType] = useState<ServiceBay['type']>('general');

  // Keep form data synced if profile updates externally
  React.useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      ...garageProfile,
      name: garageProfile.name || '',
      phone: garageProfile.phone || '',
      email: garageProfile.email || '',
      address: garageProfile.address || '',
      taxId: garageProfile.taxId || '',
      vatPercent: garageProfile.vatPercent ?? 0,
      promptPayId: garageProfile.promptPayId || '',
      bankAccountName: garageProfile.bankAccountName || '',
      bankAccountNumber: garageProfile.bankAccountNumber || '',
      bankName: garageProfile.bankName || 'ธนาคารกสิกรไทย (KBANK)',
      warrantyTerms: garageProfile.warrantyTerms || '',
      jobNoPrefix: garageProfile.jobNoPrefix || 'JOB',
      jobNoFormat: garageProfile.jobNoFormat || 'monthly',
      defaultLaborFee: garageProfile.defaultLaborFee ?? 400,
      standardLaborPresets: garageProfile.standardLaborPresets && garageProfile.standardLaborPresets.length > 0
        ? garageProfile.standardLaborPresets
        : initialStandardLaborPresets,
    }));
    if (garageProfile.standardLaborPresets && garageProfile.standardLaborPresets.length > 0) {
      setPresetList(garageProfile.standardLaborPresets);
    }
  }, [garageProfile]);

  const handleAddPreset = () => {
    if (!newPresetTitle.trim()) return;
    const item: LaborServiceItem = {
      id: `labor_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: newPresetTitle.trim(),
      fee: Math.max(0, Number(newPresetFee) || 0),
    };
    const updated = [...presetList, item];
    setPresetList(updated);
    setFormData((prev) => ({ ...prev, standardLaborPresets: updated }));
    updateGarageProfile({
      ...formData,
      standardLaborPresets: updated,
    });
    setNewPresetTitle('');
    setNewPresetFee('');
  };

  const handleDeletePreset = (id: string) => {
    const updated = presetList.filter((p) => p.id !== id);
    setPresetList(updated);
    setFormData((prev) => ({ ...prev, standardLaborPresets: updated }));
    updateGarageProfile({
      ...formData,
      standardLaborPresets: updated,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateGarageProfile({
      ...formData,
      standardLaborPresets: presetList,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleAddBayFromSettings = async () => {
    if (!newBayName.trim()) return;
    await addServiceBay({
      name: newBayName.trim(),
      type: newBayType,
    });
    setNewBayName('');
    setBackupMessage({ text: '🚗 เพิ่มช่องซ่อมใหม่เรียบร้อยแล้ว', type: 'success' });
    setTimeout(() => setBackupMessage(null), 3500);
  };

  const handleSaveEditBay = async (id: string) => {
    if (!editingBayName.trim()) return;
    await updateServiceBay(id, {
      name: editingBayName.trim(),
      type: editingBayType,
    });
    setEditingBayId(null);
    setBackupMessage({ text: '✅ อัปเดตข้อมูลช่องซ่อมเรียบร้อย', type: 'success' });
    setTimeout(() => setBackupMessage(null), 3500);
  };

  const handleExportJson = () => {
    const jsonStr = exportDatabaseJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `[อู่สงกรานต์]-สำรองข้อมูลระบบ-${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBackupMessage({ text: '📥 ส่งออกไฟล์สำรองข้อมูล JSON เรียบร้อยแล้ว', type: 'success' });
    setTimeout(() => setBackupMessage(null), 4000);
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const success = importDatabaseJson(content);
        if (success) {
          setBackupMessage({ text: '✅ กู้คืนข้อมูลจากไฟล์ JSON สำเร็จเรียบร้อย!', type: 'success' });
        } else {
          setBackupMessage({ text: '❌ ไม่สามารถกู้คืนข้อมูลได้ รูปแบบไฟล์ไม่ถูกต้อง', type: 'error' });
        }
      } catch {
        setBackupMessage({ text: '❌ เกิดข้อผิดพลาดในการอ่านไฟล์', type: 'error' });
      }
      setTimeout(() => setBackupMessage(null), 5000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportJobsExcel = () => {
    const headers = [
      'เลขที่ใบงาน',
      'วันที่เปิดใบงาน',
      'ชื่อลูกค้า',
      'เบอร์โทรศัพท์',
      'ทะเบียนรถ',
      'ยี่ห้อ/รุ่น',
      'เลขไมล์ (กม.)',
      'อาการที่แจ้งซ่อม',
      'สถานะใบงาน',
      'ช่างผู้ดูแล',
      'ช่องซ่อม',
      'ค่าอะไหล่ (บาท)',
      'ค่าแรง (บาท)',
      'ส่วนลด (บาท)',
      'ภาษี VAT (บาท)',
      'ยอดเงินสุทธิ (บาท)',
      'สถานะการชำระ',
    ];
    const rows = (jobOrders || []).map((j) => [
      j.jobNo,
      j.createdAt?.slice(0, 10),
      j.customerName,
      j.customerPhone,
      j.licensePlate,
      `${j.carBrand} ${j.carModel}`,
      j.mileage,
      j.issueDescription,
      j.status,
      j.mechanicName || '-',
      j.bayNumber ? `ช่อง ${j.bayNumber}` : '-',
      (j.partsUsed || []).reduce((acc, p) => acc + (p.totalPrice || 0), 0),
      j.laborFee || 0,
      j.discount || 0,
      ((j.totalAmount || 0) * (j.vatPercent || 0)) / 100,
      j.totalAmount || 0,
      j.paymentStatus === 'paid' ? 'ชำระแล้ว' : j.paymentStatus === 'deposit' ? 'มัดจำแล้ว' : 'รอชำระ',
    ]);
    downloadCsvFile(`[อู่สงกรานต์]-ตารางใบสั่งซ่อมทั้งหมด-${new Date().toISOString().slice(0, 10)}.csv`, [
      headers,
      ...rows,
    ]);
    setBackupMessage({ text: '📊 ส่งออกไฟล์ Excel ตารางใบสั่งซ่อมเรียบร้อยแล้ว', type: 'success' });
    setTimeout(() => setBackupMessage(null), 4000);
  };

  const handleExportPartsExcel = () => {
    const headers = [
      'รหัสอะไหล่',
      'ชื่อรายการอะไหล่',
      'หมวดหมู่',
      'ยี่ห้อ/แบรนด์',
      'รุ่นรถที่รองรับ',
      'หน่วยนับ',
      'จำนวนคงเหลือ',
      'จุดสั่งซื้อขั้นต่ำ',
      'ราคาทุน (บาท)',
      'ราคาขาย (บาท)',
      'ตำแหน่งจัดเก็บ',
    ];
    const rows = (spareParts || []).map((p) => [
      p.partCode,
      p.name,
      p.category,
      p.brand,
      p.compatibleModels,
      p.unit,
      p.stockQty,
      p.minStockQty,
      p.costPrice,
      p.sellPrice,
      p.locationRack || '-',
    ]);
    downloadCsvFile(`[อู่สงกรานต์]-ตารางสต็อกอะไหล่-${new Date().toISOString().slice(0, 10)}.csv`, [
      headers,
      ...rows,
    ]);
    setBackupMessage({ text: '📦 ส่งออกไฟล์ Excel สต็อกอะไหล่เรียบร้อยแล้ว', type: 'success' });
    setTimeout(() => setBackupMessage(null), 4000);
  };

  const handleExportCustomersExcel = () => {
    const headers = [
      'รหัสลูกค้า',
      'ชื่อลูกค้า',
      'เบอร์โทรศัพท์',
      'ที่อยู่',
      'LINE ID',
      'ทะเบียนรถคันแรก',
      'ยี่ห้อ/รุ่น',
      'จำนวนครั้งที่เข้ารับบริการ',
      'ยอดค่าใช้จ่ายสะสม (บาท)',
      'วันที่เริ่มเป็นลูกค้า',
    ];
    const rows = (customers || []).map((c) => [
      c.id,
      c.name,
      c.phone,
      c.address || '-',
      c.lineId || '-',
      c.vehicles?.[0]?.licensePlate || '-',
      `${c.vehicles?.[0]?.brand || ''} ${c.vehicles?.[0]?.model || ''}`.trim() || '-',
      c.totalVisits || 1,
      c.totalSpent || 0,
      c.createdAt?.slice(0, 10),
    ]);
    downloadCsvFile(`[อู่สงกรานต์]-ตารางรายชื่อลูกค้าและรถยนต์-${new Date().toISOString().slice(0, 10)}.csv`, [
      headers,
      ...rows,
    ]);
    setBackupMessage({ text: '👥 ส่งออกไฟล์ Excel ข้อมูลลูกค้าเรียบร้อยแล้ว', type: 'success' });
    setTimeout(() => setBackupMessage(null), 4000);
  };

  // Preview generated job number
  const nextJobPreview = generateAutoJobNo(jobOrders, formData.jobNoPrefix || 'JOB', formData.jobNoFormat || 'monthly');

  return (
    <div className="space-y-6 max-w-5xl">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#16191D] border border-orange-500/30 p-5 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <Settings className="w-6 h-6 text-orange-500" />
              <span>ศูนย์ควบคุมและปรับแต่งทุกฟีเจอร์สำหรับเจ้าของอู่ (Owner Master Control)</span>
            </h1>
            <span className="px-2 py-0.5 rounded bg-orange-500 text-black text-[10px] font-black uppercase tracking-wider">
              Owner Master
            </span>
          </div>
          <p className="text-xs text-gray-300 mt-1">
            ปรับเปลี่ยนข้อมูลอู่ โลโก้ เลขที่เอกสาร บัญชีรับเงิน ค่าแรงมาตรฐาน ผังช่องซ่อม ทีมช่าง และการซิงค์ข้อมูลได้โดยตรง 100%
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 ${
            syncStatus.connected
              ? 'bg-green-500/10 text-green-400 border border-green-500/20'
              : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
          }`}>
            <Database className="w-3.5 h-3.5" />
            <span>{syncStatus.mode === 'firestore' ? 'Cloud Firestore Real-time' : 'Local-First DB ทำงานสมบูรณ์'}</span>
          </span>
        </div>
      </div>

      {/* Notifications */}
      {savedSuccess && (
        <div className="p-4 bg-green-500/15 border border-green-500/30 rounded-xl text-xs text-green-300 flex items-center gap-2 animate-in fade-in shadow-md">
          <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
          <span className="font-bold">บันทึกการตั้งค่าระบบเรียบร้อยแล้ว! ข้อมูลใหม่มีผลในทุกหน้าจอและเอกสารพิมพ์ทันที</span>
        </div>
      )}

      {backupMessage && (
        <div
          className={`p-4 rounded-xl text-xs font-bold flex items-center justify-between border animate-in fade-in ${
            backupMessage.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/15 border-red-500/30 text-red-300'
          }`}
        >
          <span>{backupMessage.text}</span>
          <button
            type="button"
            onClick={() => setBackupMessage(null)}
            className="text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Tab Navigation for Master Control */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#2D3135] scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'profile'
              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
              : 'bg-[#16191D] text-gray-300 hover:text-white border border-[#2D3135]'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>1. ข้อมูลอู่ & แบรนดิ้ง</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'documents'
              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
              : 'bg-[#16191D] text-gray-300 hover:text-white border border-[#2D3135]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>2. เอกสาร & เลขที่ใบงาน</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('payment')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'payment'
              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
              : 'bg-[#16191D] text-gray-300 hover:text-white border border-[#2D3135]'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>3. บัญชี & พร้อมเพย์ QR</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('labor')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'labor'
              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
              : 'bg-[#16191D] text-gray-300 hover:text-white border border-[#2D3135]'
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>4. ค่าแรง & บริการมาตรฐาน</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('bays')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'bays'
              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
              : 'bg-[#16191D] text-gray-300 hover:text-white border border-[#2D3135]'
          }`}
        >
          <Car className="w-4 h-4" />
          <span>5. ช่องซ่อม & ลิฟต์ยกรถ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('staff')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'staff'
              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
              : 'bg-[#16191D] text-gray-300 hover:text-white border border-[#2D3135]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>6. ทีมช่างซ่อม</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('data')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'data'
              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
              : 'bg-[#16191D] text-gray-300 hover:text-white border border-[#2D3135]'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>7. สำรองข้อมูล & Google Sheets</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* TAB 1: PROFILE & BRANDING */}
        {activeTab === 'profile' && (
          <div className="bg-[#16191D] border border-[#2D3135] rounded-2xl p-6 shadow-md space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#2D3135] pb-3">
              <h2 className="text-sm font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                <span>1. ข้อมูลอู่ซ่อมรถ โลโก้ และแบรนดิ้ง (Garage Profile & Identity)</span>
              </h2>
              <span className="text-[11px] text-gray-400">แสดงบนหัวบิลและแถบเมนู</span>
            </div>

            {/* Logo Preview */}
            <div className="rounded-xl overflow-hidden border border-orange-500/30 bg-[#0F1113] p-2">
              <GarageLogo variant="banner" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
              <div>
                <label className="block text-gray-200 font-semibold mb-1">ชื่ออู่ซ่อมรถ (สั้น / ตัวย่อ) *</label>
                <input
                  type="text"
                  required
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="เช่น อู่สงกรานต์ (ช่างไมค์)"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 font-bold focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-gray-200 font-semibold mb-1">ชื่อกิจการเต็ม (ปรากฏบนหัวเอกสารทางการ)</label>
                <input
                  type="text"
                  value={formData.garageName || ''}
                  onChange={(e) => setFormData({ ...formData, garageName: e.target.value })}
                  placeholder="เช่น อู่สงกรานต์ (ช่างไมค์) ศูนย์บริการและซ่อมบำรุงรถยนต์"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-gray-200 font-semibold mb-1">สโลแกน / คำขวัญประจำอู่ (Tagline)</label>
                <input
                  type="text"
                  value={formData.tagline || ''}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                  placeholder="เช่น บริการซ่อมเครื่องยนต์ ช่วงล่าง แอร์ เบรก คลัตช์ เช็คระยะ & อะไหล่คุณภาพมาตรฐาน"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-gray-200 font-semibold mb-1">เบอร์โทรศัพท์ติดต่ออู่ *</label>
                <input
                  type="text"
                  required
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="เช่น 061-069-2036"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 font-mono font-bold focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-gray-200 font-semibold mb-1">ชื่อช่างใหญ่ / หัวหน้าช่าง</label>
                <input
                  type="text"
                  value={formData.mechanicName || ''}
                  onChange={(e) => setFormData({ ...formData, mechanicName: e.target.value })}
                  placeholder="เช่น ช่างสงกรานต์ สมบูรณ์ (ช่างใหญ่) หรือ ช่างไมค์"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-gray-200 font-semibold mb-1">เบอร์โทรศัพท์ช่างใหญ่ (สำหรับลูกค้าโทรตรง)</label>
                <input
                  type="text"
                  value={formData.mechanicPhone || ''}
                  onChange={(e) => setFormData({ ...formData, mechanicPhone: e.target.value })}
                  placeholder="เช่น 061-069-2036"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 font-mono focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-gray-200 font-semibold mb-1">LINE ID ของอู่ (สำหรับแจ้งเตือนและแชท)</label>
                <input
                  type="text"
                  value={formData.lineId || ''}
                  onChange={(e) => setFormData({ ...formData, lineId: e.target.value })}
                  placeholder="เช่น chaiwatmike"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 font-mono focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-gray-200 font-semibold mb-1">ลิงก์ตรง LINE (LINE Direct Add-Friend URL)</label>
                <input
                  type="text"
                  value={formData.lineDirectUrl || ''}
                  onChange={(e) => setFormData({ ...formData, lineDirectUrl: e.target.value })}
                  placeholder="เช่น https://line.me/ti/p/~chaiwatmike"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 font-mono focus:outline-none focus:border-orange-500 text-[11px]"
                />
              </div>

              <div>
                <label className="block text-gray-200 font-semibold mb-1">อีเมลติดต่อกิจการ</label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="เช่น chaiwat111mike@gmail.com"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 font-mono focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-gray-200 font-semibold mb-1">ที่อยู่อู่ซ่อมรถ (ปรากฏบนหัวใบเสร็จ)</label>
                <textarea
                  rows={2}
                  value={formData.address || ''}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="เช่น 121/1 หมู่.2 ต.แม่งอน อ.ฝาง จ.เชียงใหม่ 50320"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-gray-200 font-semibold mb-1">เลขประจำตัวผู้เสียภาษี 13 หลัก (Tax ID)</label>
                <input
                  type="text"
                  value={formData.taxId || ''}
                  onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                  placeholder="เช่น 1500900176249"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 font-mono font-bold focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-gray-200 font-semibold mb-1">ข้อความบนตราโลโก้ (Logo Text)</label>
                <input
                  type="text"
                  value={formData.logoText || ''}
                  onChange={(e) => setFormData({ ...formData, logoText: e.target.value })}
                  placeholder="เช่น อู่สงกรานต์ ช่างไมค์"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DOCUMENTS & JOB NUMBERING */}
        {activeTab === 'documents' && (
          <div className="bg-[#16191D] border border-[#2D3135] rounded-2xl p-6 shadow-md space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#2D3135] pb-3">
              <h2 className="text-sm font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span>2. การตั้งค่าเอกสารพิมพ์ & รูปแบบเลขที่ใบงาน (Documents & Invoicing)</span>
              </h2>
              <span className="text-[11px] text-gray-400">ใช้ในใบสั่งซ่อม, ใบเสนอราคา, ใบเสร็จรับเงิน</span>
            </div>

            {/* Auto Job Number Generator Settings */}
            <div className="p-4 bg-[#0F1113] border border-orange-500/30 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Hash className="w-4 h-4 text-orange-400" />
                  <span>การสร้างเลขที่ใบสั่งซ่อมอัตโนมัติ (Auto Job Order Numbering)</span>
                </span>
                <span className="text-[11px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  เลขถัดไป: {nextJobPreview}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    คำนำหน้าเลขที่เอกสาร (Job No. Prefix)
                  </label>
                  <input
                    type="text"
                    value={formData.jobNoPrefix || 'JOB'}
                    onChange={(e) => setFormData({ ...formData, jobNoPrefix: e.target.value.toUpperCase() })}
                    placeholder="เช่น JOB, SK, REP, INV"
                    className="w-full px-3 py-2 bg-[#16191D] border border-[#2D3135] rounded-xl text-orange-400 font-mono font-bold focus:outline-none focus:border-orange-500 uppercase"
                  />
                  <span className="text-[10px] text-gray-500 mt-1 block">ตัวอย่าง: JOB, SK, REPAIR</span>
                </div>

                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    รูปแบบการเรียงลำดับวันที่ (Format Pattern)
                  </label>
                  <select
                    value={formData.jobNoFormat || 'monthly'}
                    onChange={(e) => setFormData({ ...formData, jobNoFormat: e.target.value as any })}
                    className="w-full px-3 py-2 bg-[#16191D] border border-[#2D3135] rounded-xl text-white font-mono focus:outline-none focus:border-orange-500 text-xs"
                  >
                    <option value="monthly">รายเดือน (เช่น JOB-202611-001)</option>
                    <option value="daily">รายวัน (เช่น JOB-20261104-001)</option>
                  </select>
                  <span className="text-[10px] text-gray-500 mt-1 block">รีเซ็ตเลขลำดับนับ 001 ใหม่ตามรอบที่เลือก</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  อัตราภาษีมูลค่าเพิ่มเริ่มต้น VAT (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={formData.vatPercent ?? 0}
                  onChange={(e) => setFormData({ ...formData, vatPercent: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white font-mono focus:outline-none focus:border-orange-500"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">กำหนด 0% หากยังไม่ได้จดทะเบียนภาษีมูลค่าเพิ่ม หรือ 7% หากจดทะเบียน VAT</span>
              </div>
            </div>

            {/* Warranty & Terms */}
            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  เงื่อนไขการรับประกันงานซ่อม (Warranty Terms - ท้ายใบเสร็จ)
                </label>
                <textarea
                  rows={2}
                  value={formData.warrantyTerms || ''}
                  onChange={(e) => setFormData({ ...formData, warrantyTerms: e.target.value })}
                  placeholder="เช่น รับประกันงานซ่อม/อะไหล่แท้ 3 เดือน หรือ 10000 กม. (อย่างใดอย่างหนึ่งถึงก่อน) รับประกันตามเงื่อนไขของผู้ผลิต(เท่านั้น)"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 focus:outline-none focus:border-orange-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  ข้อตกลงและเงื่อนไขการให้บริการ (Terms & Conditions)
                </label>
                <textarea
                  rows={2}
                  value={formData.terms || ''}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  placeholder="ข้อตกลงเพิ่มเติม เช่น กรุณาอย่าวางสิ่งของมีค่าไว้ในรถยนต์..."
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-gray-100 focus:outline-none focus:border-orange-500 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PAYMENT & PROMPTPAY */}
        {activeTab === 'payment' && (
          <div className="bg-[#16191D] border border-[#2D3135] rounded-2xl p-6 shadow-md space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#2D3135] pb-3">
              <h2 className="text-sm font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                <QrCode className="w-4 h-4" />
                <span>3. บัญชีรับเงิน & พร้อมเพย์ QR Code (Payment & Banking)</span>
              </h2>
              <span className="text-[11px] text-gray-400">สร้าง QR ตามมาตรฐาน EMVCo ของธนาคารแห่งประเทศไทย</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  หมายเลขพร้อมเพย์ (PromptPay ID) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.promptPayId || ''}
                  onChange={(e) => setFormData({ ...formData, promptPayId: e.target.value })}
                  placeholder="เช่น 0610692036"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-orange-400 font-mono font-bold focus:outline-none focus:border-orange-500 text-sm"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">เบอร์โทร 10 หลัก หรือเลขบัตรประชาชน 13 หลัก</span>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  ประเภทพร้อมเพย์
                </label>
                <select
                  value={formData.promptPayType || 'phone'}
                  onChange={(e) => setFormData({ ...formData, promptPayType: e.target.value as any })}
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white focus:outline-none focus:border-orange-500 text-xs"
                >
                  <option value="phone">เบอร์โทรศัพท์มือถือ (10 หลัก)</option>
                  <option value="citizenId">เลขประจำตัวประชาชน / ผู้เสียภาษี (13 หลัก)</option>
                  <option value="eWallet">กระเป๋าเงินอิเล็กทรอนิกส์ (e-Wallet 15 หลัก)</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  ธนาคารเจ้าของบัญชี
                </label>
                <select
                  value={formData.bankName || 'ธนาคารกสิกรไทย (KBANK)'}
                  onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white focus:outline-none focus:border-orange-500 text-xs"
                >
                  {THAI_BANKS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  เลขที่บัญชีธนาคาร
                </label>
                <input
                  type="text"
                  value={formData.bankAccountNumber || ''}
                  onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value, bankAccount: e.target.value })}
                  placeholder="เช่น 103-2-19120-5"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white font-mono focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-gray-300 font-semibold mb-1">
                  ชื่อบัญชีธนาคาร (Account Holder Name)
                </label>
                <input
                  type="text"
                  value={formData.bankAccountName || ''}
                  onChange={(e) => setFormData({ ...formData, bankAccountName: e.target.value })}
                  placeholder="เช่น นายชัยวัฒน์ วงค์ตา"
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Live QR Code Preview */}
            <div className="pt-3 border-t border-[#2D3135] flex flex-col md:flex-row items-center gap-6 bg-[#0F1113] p-4 rounded-xl">
              <div className="w-full max-w-[280px]">
                <PromptPayQRCard
                  promptPayId={formData.promptPayId || '0610692036'}
                  accountName={formData.bankAccountName || formData.name}
                  bankName={formData.bankName}
                  bankAccountNumber={formData.bankAccountNumber}
                  shopName={formData.name}
                  showActions={false}
                />
              </div>
              <div className="flex-1 space-y-2 text-xs text-gray-300">
                <div className="flex items-center gap-2 font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ทดสอบสแกนจ่ายได้จริงด้วย Mobile Banking ทุกธนาคาร</span>
                </div>
                <p className="text-gray-400 leading-relaxed text-[11px]">
                  เมื่อบันทึกข้อมูลแล้ว QR Code นี้จะปรากฏในใบเสร็จรับเงิน ใบแจ้งหนี้ และปุ่ม "QR พร้อมเพย์" ด้านบนของระบบอู่อัตโนมัติ
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LABOR & SERVICES PRESETS */}
        {activeTab === 'labor' && (
          <div className="bg-[#16191D] border border-[#2D3135] rounded-2xl p-6 shadow-md space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#2D3135] pb-3">
              <h2 className="text-sm font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                <Wrench className="w-4 h-4" />
                <span>4. กำหนดรายการค่าแรงและค่าบริการมาตรฐานประจำอู่ ({presetList.length} รายการ)</span>
              </h2>
              <span className="text-[11px] text-gray-400">เจ้าของอู่กำหนดราคาและรายการเองได้อิสระ</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  ค่าแรงเริ่มต้นอัตโนมัติเมื่อเปิดใบสั่งซ่อม (บาท)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.defaultLaborFee ?? 400}
                  onChange={(e) => setFormData({ ...formData, defaultLaborFee: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white font-mono focus:outline-none focus:border-orange-500"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">ระบุ 0 ได้หากต้องการเริ่มต้นแบบไม่คิดค่าแรง</span>
              </div>
            </div>

            {/* Presets List */}
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {presetList.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-center justify-between p-3 bg-[#0F1113] border border-[#2D3135] hover:border-orange-500/40 rounded-xl text-xs transition-all"
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <span className="font-semibold text-white block truncate">{preset.title}</span>
                      <span className="text-[11px] font-mono text-emerald-400 font-bold">฿{Number(preset.fee || 0).toLocaleString()}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePreset(preset.id)}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      title="ลบรายการนี้"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New Preset Row */}
              <div className="p-3 bg-[#0F1113] border border-orange-500/30 rounded-xl space-y-2 mt-3">
                <span className="text-[11px] text-orange-400 font-bold block">
                  + เพิ่มรายการค่าบริการหรือค่าแรงใหม่:
                </span>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    placeholder="ชื่อบริการ เช่น เปลี่ยนถ่ายน้ำมันเกียร์, ล้างตู้แอร์, ยกคลัตช์..."
                    value={newPresetTitle}
                    onChange={(e) => setNewPresetTitle(e.target.value)}
                    className="flex-1 px-3 py-2 bg-[#16191D] border border-[#2D3135] rounded-lg text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      placeholder="ราคา (บาท)"
                      value={newPresetFee}
                      onChange={(e) => setNewPresetFee(e.target.value)}
                      className="w-28 px-3 py-2 bg-[#16191D] border border-[#2D3135] rounded-lg text-xs text-white font-mono focus:outline-none focus:border-orange-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddPreset}
                      className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-lg flex items-center gap-1 active:scale-95 transition-all shrink-0 cursor-pointer shadow-md shadow-orange-500/20"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>เพิ่มรายการ</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SERVICE BAYS */}
        {activeTab === 'bays' && (
          <div className="bg-[#16191D] border border-[#2D3135] rounded-2xl p-6 shadow-md space-y-5 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2D3135] pb-3">
              <div>
                <h2 className="text-sm font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                  <Car className="w-4 h-4" />
                  <span>5. จัดการช่องซ่อม & ลิฟต์ยกรถประจำอู่ ({serviceBays.length} ช่อง)</span>
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  เจ้าของอู่สามารถ เพิ่ม ลบ เปลี่ยนชื่อ และกำหนดประเภทของช่องซ่อมได้โดยตรง
                </p>
              </div>
            </div>

            {/* Quick Add Bay Form */}
            <div className="p-3 bg-[#0F1113] border border-orange-500/30 rounded-xl space-y-2">
              <span className="text-[11px] text-orange-400 font-bold block">
                + เพิ่มช่องซ่อมใหม่ลงในผังอู่:
              </span>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  placeholder="ชื่อช่องซ่อม เช่น ลิฟต์ยกรถ 4 (งานช่วงล่าง), หลุมถ่ายน้ำมันเครื่อง..."
                  value={newBayName}
                  onChange={(e) => setNewBayName(e.target.value)}
                  className="flex-1 px-3 py-2 bg-[#16191D] border border-[#2D3135] rounded-lg text-xs text-white focus:outline-none focus:border-orange-500"
                />
                <select
                  value={newBayType}
                  onChange={(e) => setNewBayType(e.target.value as any)}
                  className="px-3 py-2 bg-[#16191D] border border-[#2D3135] rounded-lg text-xs text-white focus:outline-none focus:border-orange-500"
                >
                  {BAY_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddBayFromSettings}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-lg flex items-center gap-1 active:scale-95 transition-all shrink-0 cursor-pointer shadow-md shadow-orange-500/20"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>เพิ่มช่องซ่อม</span>
                </button>
              </div>
            </div>

            {/* Bays List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
              {serviceBays.map((bay) => (
                <div
                  key={bay.id}
                  className="p-4 bg-[#0F1113] border border-[#2D3135] rounded-xl space-y-3 flex flex-col justify-between"
                >
                  {editingBayId === bay.id ? (
                    <div className="space-y-2 text-xs">
                      <input
                        type="text"
                        value={editingBayName}
                        onChange={(e) => setEditingBayName(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-[#16191D] border border-orange-500 rounded-lg text-white font-bold text-xs"
                      />
                      <select
                        value={editingBayType}
                        onChange={(e) => setEditingBayType(e.target.value as any)}
                        className="w-full px-2.5 py-1.5 bg-[#16191D] border border-[#2D3135] rounded-lg text-white text-xs"
                      >
                        {BAY_TYPE_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <div className="flex gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleSaveEditBay(bay.id)}
                          className="flex-1 py-1 bg-orange-500 text-white rounded text-[11px] font-bold"
                        >
                          บันทึก
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBayId(null)}
                          className="px-3 py-1 bg-[#16191D] text-gray-300 rounded text-[11px]"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-[#2D3135]">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-400 font-mono font-bold text-xs flex items-center justify-center">
                            #{bay.bayNumber}
                          </span>
                          <span className="font-bold text-white text-xs">{bay.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBayId(bay.id);
                              setEditingBayName(bay.name);
                              setEditingBayType(bay.type);
                            }}
                            className="p-1 rounded text-gray-400 hover:text-orange-400"
                            title="แก้ไข"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteServiceBay(bay.id)}
                            className="p-1 rounded text-gray-400 hover:text-red-400"
                            title="ลบ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between text-[11px]">
                        <span className="text-gray-400">สถานะ:</span>
                        <select
                          value={bay.status}
                          onChange={(e) => updateBayStatus(bay.id, e.target.value as any)}
                          className="text-[11px] bg-[#16191D] border border-[#2D3135] rounded px-2 py-0.5 text-gray-200"
                        >
                          <option value="available">🟢 ว่าง</option>
                          <option value="occupied">🟠 มีรถจอด</option>
                          <option value="maintenance">🔴 ปิดซ่อม</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: STAFF & MECHANICS */}
        {activeTab === 'staff' && (
          <div className="bg-[#16191D] border border-[#2D3135] rounded-2xl p-6 shadow-md space-y-5 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2D3135] pb-3">
              <div>
                <h2 className="text-sm font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>6. จัดการทีมช่างซ่อมและบุคลากรประจำอู่ ({mechanics.length} ท่าน)</span>
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  เจ้าของอู่สามารถ เพิ่ม ลบ และแก้ไขรายชื่อช่าง เบอร์โทรศัพท์ ตำแหน่ง และความเชี่ยวชาญได้โดยตรง
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsMechanicModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md shadow-orange-500/20 active:scale-95 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>+ จัดการ & เพิ่มรายชื่อช่าง</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {mechanics.map((mech, index) => (
                <div key={mech.id} className="p-4 bg-[#0F1113] rounded-xl border border-[#2D3135] space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">{mech.name}</p>
                      <p className="text-[11px] text-orange-400 font-semibold">{mech.positionTitle || 'ช่างประจำ'}</p>
                      <p className="text-[11px] text-gray-400 font-mono mt-0.5">{mech.phone}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      mech.status === 'available' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-orange-500/10 text-orange-400'
                    }`}>
                      {mech.status === 'available' ? 'พร้อมรับงาน' : 'กำลังซ่อม'}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[#2D3135] flex items-center justify-between text-[11px] text-gray-400">
                    <span>ความเชี่ยวชาญ: {mech.specialties?.length || 0} ด้าน</span>
                    <button
                      type="button"
                      onClick={() => setIsMechanicModalOpen(true)}
                      className="text-orange-400 font-bold hover:underline"
                    >
                      แก้ไข &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: DATA & GOOGLE SHEETS */}
        {activeTab === 'data' && (
          <div className="bg-[#16191D] border border-blue-500/30 rounded-2xl p-6 shadow-md space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2D3135] pb-3">
              <div>
                <h2 className="text-sm font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  <span>7. สำรองข้อมูลระบบอู่ & เชื่อมโยง Google Sheets (Cloud Sync & Backups)</span>
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  สำรองข้อมูลทุกอย่างเก็บไว้ในเครื่องคอมพิวเตอร์ หรือส่งออกเป็นไฟล์ Excel เพื่อความปลอดภัยสูงสุด
                </p>
              </div>
            </div>

            {/* Google Sheets Integration */}
            <div className="p-4 bg-[#0F1113] border border-emerald-500/30 rounded-xl space-y-3">
              <span className="text-xs font-bold text-emerald-400 block flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4" />
                <span>การเชื่อมโยง Google Sheets อัตโนมัติ (Google Sheets Integration)</span>
              </span>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                ข้อมูลสต็อกอะไหล่ ลูกค้า และใบสั่งซ่อมจะถูกซิงค์ขึ้นแผ่นงาน Google Sheets เพื่อเปิดดูผ่านมือถือหรือแชร์ให้ทีมงาน
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Spreadsheet ID</label>
                  <input
                    type="text"
                    value={formData.googleSheetsId || ''}
                    onChange={(e) => setFormData({ ...formData, googleSheetsId: e.target.value })}
                    className="w-full px-3 py-2 bg-[#16191D] border border-[#2D3135] rounded-xl text-gray-100 font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center gap-3 pt-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-200">
                    <input
                      type="checkbox"
                      checked={formData.autoSyncGoogleSheets ?? true}
                      onChange={(e) => setFormData({ ...formData, autoSyncGoogleSheets: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-500 focus:ring-0 bg-[#16191D] border-[#2D3135]"
                    />
                    <span>เปิดระบบซิงค์ Google Sheets อัตโนมัติในพื้นหลัง</span>
                  </label>
                </div>
              </div>
            </div>

            {/* 1. Full Database JSON Backup & Restore */}
            <div className="p-4 bg-[#0F1113] border border-[#2D3135] rounded-xl space-y-3">
              <span className="text-xs font-bold text-white block flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                <span>1. สำรองข้อมูลระบบทั้งหมด (Full System Backup - JSON)</span>
              </span>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                บันทึกใบสั่งซ่อมทั้งหมด, สต็อกอะไหล่, รายชื่อลูกค้าและรถยนต์, ทีมช่าง, ช่องซ่อม และการตั้งค่าอู่ เป็นไฟล์ .json
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-blue-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>ดาวน์โหลดไฟล์สำรองข้อมูล (.JSON)</span>
                </button>

                <label className="px-4 py-2.5 rounded-xl bg-[#1C2025] hover:bg-[#25292E] text-gray-200 hover:text-white border border-[#2D3135] font-bold text-xs flex items-center gap-2 active:scale-95 transition-all cursor-pointer">
                  <Upload className="w-4 h-4 text-blue-400" />
                  <span>นำเข้าไฟล์กู้คืน (.JSON)</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportJsonFile}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* 2. Excel CSV Exports */}
            <div className="p-4 bg-[#0F1113] border border-[#2D3135] rounded-xl space-y-3">
              <span className="text-xs font-bold text-white block flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>2. ส่งออกไฟล์ตาราง Excel (.CSV ภาษาไทยคมชัด ไม่เพี้ยน)</span>
              </span>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                ส่งออกไฟล์ตารางแยกตามหมวดหมู่เพื่อนำไปทำบัญชี วิเคราะห์ยอดขาย หรือตรวจนับสต็อก
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleExportJobsExcel}
                  className="px-4 py-2 rounded-xl bg-[#1C2025] hover:bg-[#282E35] border border-orange-500/40 text-orange-300 hover:text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-orange-400" />
                  <span>ส่งออกใบสั่งซ่อม ({jobOrders.length} รายการ)</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportPartsExcel}
                  className="px-4 py-2 rounded-xl bg-[#1C2025] hover:bg-[#282E35] border border-emerald-500/40 text-emerald-300 hover:text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-emerald-400" />
                  <span>ส่งออกสต็อกอะไหล่ ({spareParts.length} รายการ)</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCustomersExcel}
                  className="px-4 py-2 rounded-xl bg-[#1C2025] hover:bg-[#282E35] border border-blue-500/40 text-blue-300 hover:text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-blue-400" />
                  <span>ส่งออกรายชื่อลูกค้า ({customers.length} ราย)</span>
                </button>
              </div>
            </div>

            {/* Factory Reset */}
            <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-xl space-y-2">
              <span className="text-xs font-bold text-red-400 block flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span>รีเซ็ตระบบและข้อมูล (Factory Reset)</span>
              </span>
              <p className="text-[11px] text-gray-400">
                ล้างข้อมูลที่บันทึกไว้ในเครื่องทั้งหมด และคืนค่าเป็นข้อมูลตัวอย่างเริ่มต้นของอู่
              </p>
              {isConfirmingReset ? (
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetToDefaultData();
                      setIsConfirmingReset(false);
                      setBackupMessage({ text: 'คืนค่าข้อมูลเริ่มต้นเรียบร้อยแล้ว', type: 'success' });
                    }}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl"
                  >
                    ยืนยันการล้างข้อมูลทั้งหมด
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsConfirmingReset(false)}
                    className="px-4 py-2 bg-[#1C2025] text-gray-300 rounded-xl text-xs"
                  >
                    ยกเลิก
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsConfirmingReset(true)}
                  className="px-4 py-2 bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-800 rounded-xl text-xs font-bold mt-1"
                >
                  รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้น
                </button>
              )}
            </div>
          </div>
        )}

        {/* Global Save Button at bottom */}
        <div className="flex items-center justify-between pt-4 border-t border-[#2D3135]">
          <span className="text-xs text-gray-400">
            * การกดบันทึกจะอัปเดตข้อมูลทุกส่วนลงในระบบทันที
          </span>
          <button
            type="submit"
            className="px-8 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-sm shadow-xl shadow-orange-500/25 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4 stroke-[2.5]" />
            <span>บันทึกการตั้งค่าทั้งหมด (Save Changes)</span>
          </button>
        </div>

      </form>

      {/* Mechanic Manager Modal */}
      <MechanicManagerModal
        isOpen={isMechanicModalOpen}
        onClose={() => setIsMechanicModalOpen(false)}
      />
    </div>
  );
};
