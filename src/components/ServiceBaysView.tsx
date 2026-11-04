import React, { useState } from 'react';
import {
  Wrench,
  Car,
  Users,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Phone,
  Star,
  Clock,
  ShieldCheck,
  Zap,
  Activity,
  Edit2,
  Plus,
  Trash2,
  X,
  Settings,
  Layers
} from 'lucide-react';
import { useGarage } from '../context/GarageContext';
import { ServiceBay, MechanicStaff } from '../types';
import { MechanicManagerModal } from './MechanicManagerModal';

interface ServiceBaysViewProps {
  onSelectJob: (jobId: string) => void;
  onOpenNewJobModal: () => void;
}

const BAY_TYPE_OPTIONS: { id: ServiceBay['type']; label: string }[] = [
  { id: 'quick_service', label: 'งานเช็คระยะด่วน / เปลี่ยนถ่ายของเหลว' },
  { id: 'suspension', label: 'ช่วงล่าง & ระบบเบรก' },
  { id: 'engine', label: 'เครื่องยนต์ & ระบบส่งกำลัง' },
  { id: 'alignment', label: 'ตั้งศูนย์ถ่วงล้อ & ยาง' },
  { id: 'general', label: 'งานซ่อมบำรุงทั่วไป' },
];

export const ServiceBaysView: React.FC<ServiceBaysViewProps> = ({
  onSelectJob,
  onOpenNewJobModal,
}) => {
  const {
    serviceBays,
    mechanics,
    jobOrders,
    updateBayStatus,
    updateMechanicStatus,
    addServiceBay,
    updateServiceBay,
    deleteServiceBay
  } = useGarage();

  const [isMechanicModalOpen, setIsMechanicModalOpen] = useState(false);
  const [isAddBayModalOpen, setIsAddBayModalOpen] = useState(false);
  const [editingBay, setEditingBay] = useState<ServiceBay | null>(null);
  const [deleteConfirmBay, setDeleteConfirmBay] = useState<ServiceBay | null>(null);

  // Form states
  const [bayName, setBayName] = useState('');
  const [bayType, setBayType] = useState<ServiceBay['type']>('quick_service');
  const [bayNumberInput, setBayNumberInput] = useState<number>(1);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const occupiedCount = serviceBays.filter((b) => b.status === 'occupied').length;
  const availableCount = serviceBays.filter((b) => b.status === 'available').length;
  const maintenanceCount = serviceBays.filter((b) => b.status === 'maintenance').length;

  const showNotification = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleOpenAddBay = () => {
    const nextNum = serviceBays.length > 0 ? Math.max(...serviceBays.map((b) => b.bayNumber)) + 1 : 1;
    setBayNumberInput(nextNum);
    setBayName(`ลิฟต์ยกรถ ${nextNum}`);
    setBayType('general');
    setIsAddBayModalOpen(true);
  };

  const handleSaveAddBay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bayName.trim()) return;
    try {
      await addServiceBay({
        name: bayName.trim(),
        type: bayType,
      });
      setIsAddBayModalOpen(false);
      showNotification(`เพิ่มช่องซ่อม "${bayName}" สำเร็จเรียบร้อย`);
    } catch {
      showNotification('เกิดข้อผิดพลาดในการเพิ่มช่องซ่อม');
    }
  };

  const handleOpenEditBay = (bay: ServiceBay) => {
    setEditingBay(bay);
    setBayName(bay.name);
    setBayType(bay.type);
    setBayNumberInput(bay.bayNumber);
  };

  const handleSaveEditBay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBay || !bayName.trim()) return;
    try {
      await updateServiceBay(editingBay.id, {
        name: bayName.trim(),
        type: bayType,
        bayNumber: bayNumberInput,
      });
      setEditingBay(null);
      showNotification(`แก้ไขข้อมูลช่องซ่อม #${bayNumberInput} สำเร็จ`);
    } catch {
      showNotification('เกิดข้อผิดพลาดในการแก้ไขช่องซ่อม');
    }
  };

  const handleDeleteBay = async (bay: ServiceBay) => {
    try {
      await deleteServiceBay(bay.id);
      setDeleteConfirmBay(null);
      showNotification(`ลบช่องซ่อม #${bay.bayNumber} เรียบร้อยแล้ว`);
    } catch {
      showNotification('เกิดข้อผิดพลาดในการลบช่องซ่อม');
    }
  };

  const getBayTypeLabel = (type: ServiceBay['type']) => {
    const match = BAY_TYPE_OPTIONS.find((o) => o.id === type);
    return match ? match.label : type;
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {feedbackMsg && (
        <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs font-bold flex items-center justify-between animate-in fade-in">
          <span>{feedbackMsg}</span>
          <button onClick={() => setFeedbackMsg(null)} className="text-gray-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Header with Owner Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#16191D] border border-[#2D3135] p-5 rounded-xl shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
              <Wrench className="w-5 h-5 text-orange-500" />
              <span>ช่องซ่อม & ลิฟต์ยกรถ & ทีมช่าง (Service Bays & Staff)</span>
            </h1>
            <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20 text-[10px] font-bold">
              สิทธิ์เจ้าของอู่
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            เจ้าของอู่สามารถ เพิ่ม ลบ และแก้ไขช่องซ่อม {serviceBays.length} ช่อง (ใช้งาน {occupiedCount} • ว่าง {availableCount} • บำรุง {maintenanceCount}) และบริหารทีมช่างได้อย่างอิสระ
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleOpenAddBay}
            className="px-4 py-2 rounded-lg bg-[#0F1113] hover:bg-[#1C2025] text-orange-400 border border-orange-500/30 font-bold text-xs sm:text-sm flex items-center gap-1.5 active:scale-95 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>+ เพิ่มช่องซ่อมใหม่</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewJobModal}
            className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-500/20 flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            <span>+ เปิดรับรถเข้าช่องซ่อม</span>
          </button>
        </div>
      </div>

      {/* Service Bays Floor Plan */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-gray-200 flex items-center gap-2">
            <Car className="w-4 h-4 text-orange-500" />
            <span>ผังช่องซ่อมและลิฟต์ยกรถประจำอู่ ({serviceBays.length} ช่อง)</span>
          </h2>
          <span className="text-[11px] text-gray-400">
            คลิกปุ่ม "แก้ไข" หรือ "ลบ" บนการ์ดเพื่อปรับแต่ง
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {serviceBays.map((bay) => {
            const currentJob = jobOrders.find(
              (j) =>
                (bay.currentJobId && j.id === bay.currentJobId) ||
                (j.bayNumber === bay.bayNumber && j.status !== 'delivered' && j.status !== 'completed' && j.status !== 'closed')
            );
            const isOccupied = (bay.status === 'occupied' || !!currentJob) && bay.status !== 'maintenance' && !!currentJob;

            return (
              <div
                key={bay.id}
                className={`p-5 rounded-xl border transition-all flex flex-col justify-between ${
                  isOccupied
                    ? 'bg-[#16191D] border-orange-500/40 shadow-lg shadow-orange-500/5'
                    : bay.status === 'maintenance'
                    ? 'bg-[#0F1113] border-[#2D3135] opacity-80'
                    : 'bg-[#16191D] border-[#2D3135] hover:border-green-500/40'
                }`}
              >
                <div>
                  {/* Bay Top Header */}
                  <div className="flex items-start justify-between pb-3 border-b border-[#2D3135]">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs font-mono shadow-sm shrink-0 ${
                          isOccupied
                            ? 'bg-orange-500 text-white'
                            : bay.status === 'maintenance'
                            ? 'bg-[#0F1113] text-gray-400 border border-[#2D3135]'
                            : 'bg-green-500/10 text-green-400 border border-green-500/20'
                        }`}
                      >
                        #{bay.bayNumber}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <span>{bay.name}</span>
                        </h3>
                        <span className="text-[10px] text-orange-400/90 font-medium block mt-0.5">
                          {getBayTypeLabel(bay.type)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEditBay(bay)}
                        title="แก้ไขชื่อและประเภทช่องซ่อมนี้"
                        className="p-1.5 rounded-lg bg-[#0F1113] hover:bg-[#20252C] text-gray-300 hover:text-orange-400 border border-[#2D3135] transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteConfirmBay(bay)}
                        title="ลบช่องซ่อมนี้ออกจากอู่"
                        className="p-1.5 rounded-lg bg-[#0F1113] hover:bg-red-500/20 text-gray-400 hover:text-red-400 border border-[#2D3135] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Bay Status Selector */}
                  <div className="flex items-center justify-between pt-2.5 text-xs">
                    <span className="text-gray-400 text-[11px]">สถานะช่อง:</span>
                    <select
                      value={bay.status}
                      onChange={(e) => updateBayStatus(bay.id, e.target.value as any)}
                      className="text-xs bg-[#0F1113] border border-[#2D3135] rounded-lg px-2.5 py-1 text-gray-200 font-medium focus:outline-none focus:border-orange-500"
                    >
                      <option value="available">🟢 ช่องว่าง (พร้อมรับรถ)</option>
                      <option value="occupied">🟠 กำลังซ่อม (มีรถจอด)</option>
                      <option value="maintenance">🔴 ปิดตรวจเช็ค (ซ่อมบำรุง)</option>
                    </select>
                  </div>

                  {/* Bay Body Content */}
                  {isOccupied && currentJob ? (
                    <div
                      onClick={() => onSelectJob(currentJob.id)}
                      className="mt-3 p-3 bg-[#0F1113] hover:bg-[#1C2025] rounded-xl border border-[#2D3135] cursor-pointer space-y-2 transition-all group shadow-inner"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-orange-400 font-mono">{currentJob.licensePlate}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-[#16191D] text-gray-400 border border-[#2D3135] font-mono">
                          {currentJob.jobNo}
                        </span>
                      </div>

                      <p className="text-xs font-semibold text-gray-200">
                        {currentJob.carBrand} {currentJob.carModel} ({currentJob.customerName})
                      </p>

                      <p className="text-[11px] text-gray-400 line-clamp-1 bg-[#16191D] p-1.5 rounded border border-[#2D3135]">
                        อาการ: {currentJob.issueDescription}
                      </p>

                      <div className="pt-2 border-t border-[#2D3135] flex items-center justify-between text-xs">
                        <span className="text-gray-400 text-[11px]">
                          ช่าง: <strong className="text-gray-200">{currentJob.mechanicName || 'ยังไม่ระบุ'}</strong>
                        </span>
                        <span className="text-orange-400 font-bold text-[11px] group-hover:underline">
                          ดูใบสั่งซ่อม &rarr;
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 py-5 text-center text-gray-500 text-xs bg-[#0F1113] rounded-xl border border-[#2D3135]/50">
                      {bay.status === 'maintenance' ? (
                        <p className="text-amber-400/90 font-medium">⚠️ ช่องซ่อมอยู่ระหว่างตรวจเช็คสภาพความปลอดภัย</p>
                      ) : (
                        <>
                          <p className="text-gray-400 font-medium">ช่องซ่อมว่าง พร้อมให้บริการ</p>
                          <button
                            type="button"
                            onClick={onOpenNewJobModal}
                            className="mt-1.5 text-xs font-bold text-orange-400 hover:text-orange-300 inline-block"
                          >
                            + มอบหมายงานให้ช่องนี้
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mechanics / Staff Section */}
      <div className="bg-[#16191D] border border-[#2D3135] rounded-xl p-6 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-orange-500" />
              <span>ทีมช่างซ่อมและช่างเทคนิค ({mechanics.length} ท่าน)</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              เจ้าของอู่สามารถ เพิ่ม ลบ และแก้ไขข้อมูลช่าง เบอร์โทร ตำแหน่ง และความเชี่ยวชาญได้อิสระ
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsMechanicModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md shadow-orange-500/20 active:scale-95 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ จัดการ & เพิ่มรายชื่อช่าง</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mechanics.map((mech, index) => {
            const currentMechJobs = jobOrders.filter(
              (j) => j.mechanicId === mech.id && j.status !== 'delivered' && j.status !== 'closed'
            );

            return (
              <div
                key={mech.id}
                className="p-5 bg-[#0F1113] border border-[#2D3135] hover:border-orange-500/40 rounded-xl space-y-3.5 transition-all shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-sm font-mono shrink-0 shadow-inner">
                        #{index + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-400 font-bold border border-orange-500/20">
                            {mech.positionTitle || (mech.role === 'lead' ? 'หัวหน้าช่าง' : `ช่างตำแหน่ง #${index + 1}`)}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-1">{mech.name}</h4>
                        <p className="text-[11px] text-gray-400 font-mono mt-0.5 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-orange-400" />
                          <span>{mech.phone}</span>
                        </p>
                      </div>
                    </div>

                    <select
                      value={mech.status}
                      onChange={(e) => updateMechanicStatus(mech.id, e.target.value as any)}
                      className="text-[11px] bg-[#16191D] border border-[#2D3135] rounded-lg px-2.5 py-1 text-gray-200 focus:outline-none focus:border-orange-500"
                    >
                      <option value="available">ว่าง (พร้อมรับ)</option>
                      <option value="busy">กำลังซ่อม</option>
                      <option value="leave">ลา</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {mech.specialties.map((spec, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 bg-[#16191D] text-gray-300 rounded text-[10px] border border-[#2D3135]"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#2D3135] space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>งานที่กำลังทำ: <strong className="text-orange-400 font-mono">{currentMechJobs.length} คัน</strong></span>
                    <span className="flex items-center gap-1 text-orange-400 font-semibold text-[11px]">
                      <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                      <span className="font-mono">{mech.rating}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsMechanicModalOpen(true)}
                    className="w-full py-1.5 px-3 rounded-lg bg-[#16191D] hover:bg-[#20252C] text-orange-300 hover:text-white border border-[#2D3135] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>แก้ไขข้อมูล / จัดการ</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: Add New Service Bay */}
      {isAddBayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#16191D] border border-[#2D3135] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-4 bg-[#1C2025] border-b border-[#2D3135] flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <PlusCircle className="w-4 h-4 text-orange-500" />
                <span>เพิ่มช่องซ่อม & ลิฟต์ยกรถใหม่ (Add Service Bay)</span>
              </div>
              <button
                type="button"
                onClick={() => setIsAddBayModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-[#25292E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAddBay} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  ชื่อช่องซ่อม / ลิฟต์ยกรถ *
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ลิฟต์ยกรถ 4 (งานช่วงล่าง), หลุมเปลี่ยนถ่ายน้ำมัน..."
                  value={bayName}
                  onChange={(e) => setBayName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white focus:outline-none focus:border-orange-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  ประเภทงานซ่อมประจำช่อง *
                </label>
                <select
                  value={bayType}
                  onChange={(e) => setBayType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white focus:outline-none focus:border-orange-500 text-xs"
                >
                  {BAY_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-[#0F1113] rounded-xl border border-[#2D3135] text-[11px] text-gray-400">
                <span>หมายเลขช่องอัตโนมัติ: <strong className="text-orange-400 font-mono">#{bayNumberInput}</strong> (สามารถแก้ไขได้ภายหลัง)</span>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#2D3135]">
                <button
                  type="button"
                  onClick={() => setIsAddBayModalOpen(false)}
                  className="px-4 py-2 bg-[#0F1113] text-gray-300 hover:text-white rounded-xl border border-[#2D3135] font-semibold text-xs"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-md shadow-orange-500/20 text-xs"
                >
                  บันทึกช่องซ่อมใหม่
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Service Bay */}
      {editingBay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#16191D] border border-[#2D3135] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-4 bg-[#1C2025] border-b border-[#2D3135] flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Edit2 className="w-4 h-4 text-orange-500" />
                <span>แก้ไขข้อมูลช่องซ่อม #{editingBay.bayNumber}</span>
              </div>
              <button
                type="button"
                onClick={() => setEditingBay(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-[#25292E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditBay} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  หมายเลขช่องซ่อม (Bay Number)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={bayNumberInput}
                  onChange={(e) => setBayNumberInput(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white font-mono focus:outline-none focus:border-orange-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  ชื่อช่องซ่อม / ลิฟต์ยกรถ *
                </label>
                <input
                  type="text"
                  required
                  value={bayName}
                  onChange={(e) => setBayName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white focus:outline-none focus:border-orange-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-semibold mb-1">
                  ประเภทงานซ่อมประจำช่อง *
                </label>
                <select
                  value={bayType}
                  onChange={(e) => setBayType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#0F1113] border border-[#2D3135] rounded-xl text-white focus:outline-none focus:border-orange-500 text-xs"
                >
                  {BAY_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#2D3135]">
                <button
                  type="button"
                  onClick={() => setEditingBay(null)}
                  className="px-4 py-2 bg-[#0F1113] text-gray-300 hover:text-white rounded-xl border border-[#2D3135] font-semibold text-xs"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-md shadow-orange-500/20 text-xs"
                >
                  บันทึกการแก้ไข
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Delete Service Bay */}
      {deleteConfirmBay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#16191D] border border-red-500/40 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-5 space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center font-bold">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">ยืนยันการลบช่องซ่อม?</h3>
                <p className="text-gray-400 text-xs">#{deleteConfirmBay.bayNumber} {deleteConfirmBay.name}</p>
              </div>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed bg-[#0F1113] p-3 rounded-xl border border-[#2D3135]">
              หากลบช่องซ่อมนี้ ข้อมูลช่องซ่อมจะถูกนำออกจากผังอู่ทันที การดำเนินการนี้ไม่สามารถยกเลิกได้
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteConfirmBay(null)}
                className="px-4 py-2 bg-[#0F1113] text-gray-300 hover:text-white rounded-xl border border-[#2D3135] font-semibold text-xs"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => handleDeleteBay(deleteConfirmBay)}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-md shadow-red-600/30 text-xs"
              >
                ยืนยันลบช่องซ่อม
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mechanic Manager Modal */}
      <MechanicManagerModal
        isOpen={isMechanicModalOpen}
        onClose={() => setIsMechanicModalOpen(false)}
      />
    </div>
  );
};
