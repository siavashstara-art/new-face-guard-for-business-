import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StaffMember } from '../types';
import {
  UserCheck,
  UserPlus,
  Phone,
  Clock,
  Calendar,
  CheckCircle2,
  Edit2,
  Trash2,
  X,
  Scissors,
  ToggleLeft,
  ToggleRight,
  Shield,
  Briefcase,
} from 'lucide-react';

export const StaffScreen: React.FC = () => {
  const { staff, services, appointments, visits, addStaff, updateStaff, toggleStaffActive, permissions } = useApp();

  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formJobTitle, setFormJobTitle] = useState('استایلیست تخصصی');
  const [formSpecialty, setFormSpecialty] = useState('');
  const [formAssignedServices, setFormAssignedServices] = useState<string[]>([]);
  const [formStartHour, setFormStartHour] = useState('10:00');
  const [formEndHour, setFormEndHour] = useState('20:00');

  const handleOpenAdd = () => {
    setFormName('');
    setFormPhone('');
    setFormJobTitle('استایلیست تخصصی');
    setFormSpecialty('');
    setFormAssignedServices(services.map((s) => s.id));
    setFormStartHour('10:00');
    setFormEndHour('20:00');
    setIsAddingNew(true);
  };

  const handleOpenEdit = (s: StaffMember) => {
    setEditingStaff(s);
    setFormName(s.fullName);
    setFormPhone(s.phoneNumber);
    setFormJobTitle(s.jobTitle);
    setFormSpecialty(s.specialty);
    setFormAssignedServices(s.assignedServiceIds || []);
    setFormStartHour(s.startHour);
    setFormEndHour(s.endHour);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAddingNew) {
      addStaff({
        fullName: formName,
        phoneNumber: formPhone,
        jobTitle: formJobTitle,
        specialty: formSpecialty,
        assignedServiceIds: formAssignedServices,
        workingDays: [1, 2, 3, 4, 5, 6],
        startHour: formStartHour,
        endHour: formEndHour,
        isActive: true,
        avatarUrl: '',
        branchId: 'branch_main',
      });
      setIsAddingNew(false);
    } else if (editingStaff) {
      updateStaff({
        ...editingStaff,
        fullName: formName,
        phoneNumber: formPhone,
        jobTitle: formJobTitle,
        specialty: formSpecialty,
        assignedServiceIds: formAssignedServices,
        startHour: formStartHour,
        endHour: formEndHour,
      });
      setEditingStaff(null);
    }
  };

  const toggleServiceAssignment = (serviceId: string) => {
    setFormAssignedServices((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-rose-500" />
            <span>مدیریت پرسنل، تخصص‌ها و شیفت کاری</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            تخصیص خدمات، ساعت کاری و جلوگیری از تداخل نوبت‌های آرایشگران
          </p>
        </div>

        {permissions.canManageStaff && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-rose-950/40 transition active:scale-95 self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>ثبت آرایشگر / پرسنل جدید</span>
          </button>
        )}
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map((member) => {
          const assignedAppts = appointments.filter(
            (a) => a.staffId === member.id && a.status !== 'CANCELLED'
          );
          const completedStaffVisits = visits.filter((v) => v.staffId === member.id);
          const staffRevenue = completedStaffVisits.reduce((sum, v) => sum + v.totalAmountTomans, 0);

          return (
            <div
              key={member.id}
              className={`bg-slate-900/90 border rounded-2xl p-5 flex flex-col justify-between transition hover:border-slate-700 ${
                member.isActive ? 'border-slate-800' : 'border-slate-800/40 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-indigo-600 flex items-center justify-center font-extrabold text-white text-base shadow-md">
                      {member.fullName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-white">{member.fullName}</h3>
                      <span className="text-xs text-rose-400 font-medium block">
                        {member.jobTitle}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      member.isActive
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {member.isActive ? 'فعال در نوبت‌دهی' : 'غیرفعال'}
                  </span>
                </div>

                {member.specialty && (
                  <p className="text-xs text-slate-300 mt-3 p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                    تخصص: {member.specialty}
                  </p>
                )}

                {/* Working hours & Workload stats */}
                <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                    <span className="text-[11px] text-slate-400 block mb-0.5">شیفت کاری</span>
                    <span className="font-bold text-white flex items-center gap-1">
                      <Clock className="w-3 h-3 text-rose-400" />
                      <span>{member.startHour} تا {member.endHour}</span>
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                    <span className="text-[11px] text-slate-400 block mb-0.5">نوبت‌های محول‌شده</span>
                    <span className="font-bold text-emerald-400">
                      {assignedAppts.length} نوبت
                    </span>
                  </div>
                </div>

                {/* Assigned services count */}
                <div className="mt-3 text-xs text-slate-400 flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5 text-slate-500" />
                  <span>{member.assignedServiceIds?.length || 0} خدمت قابل ارائه</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <button
                  onClick={() => toggleStaffActive(member.id)}
                  className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
                >
                  {member.isActive ? (
                    <>
                      <ToggleRight className="w-5 h-5 text-emerald-400" />
                      <span>فعال</span>
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="w-5 h-5 text-slate-500" />
                      <span>غیرفعال</span>
                    </>
                  )}
                </button>

                {permissions.canManageStaff && (
                  <button
                    onClick={() => handleOpenEdit(member)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                    title="ویرایش مشخصات"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Staff Modal */}
      {(isAddingNew || editingStaff) && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">
                {isAddingNew ? 'ثبت پرسنل جدید' : 'ویرایش پرسنل'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingStaff(null);
                }}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">نام و نام خانوادگی</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="مثال: استاد فلاحی"
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">شماره تماس مستقیم</label>
                <input
                  type="text"
                  required
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">عنوان شغلی</label>
                  <input
                    type="text"
                    value={formJobTitle}
                    onChange={(e) => setFormJobTitle(e.target.value)}
                    placeholder="مستر هیرکات، کالریست..."
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">تخصص اصلی</label>
                  <input
                    type="text"
                    value={formSpecialty}
                    onChange={(e) => setFormSpecialty(e.target.value)}
                    placeholder="کوپ ژورنالی، فیشیال..."
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">ساعت شروع شیفت</label>
                  <input
                    type="time"
                    value={formStartHour}
                    onChange={(e) => setFormStartHour(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">ساعت پایان شیفت</label>
                  <input
                    type="time"
                    value={formEndHour}
                    onChange={(e) => setFormEndHour(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">
                  خدمات مجاز برای این آرایشگر
                </label>
                <div className="max-h-36 overflow-y-auto space-y-1.5 p-2 rounded-xl bg-slate-950 border border-slate-800">
                  {services.map((srv) => (
                    <label
                      key={srv.id}
                      className="flex items-center gap-2 text-xs text-slate-300 p-1 hover:bg-slate-900 rounded cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formAssignedServices.includes(srv.id)}
                        onChange={() => toggleServiceAssignment(srv.id)}
                        className="w-4 h-4 accent-rose-600 rounded"
                      />
                      <span>{srv.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingStaff(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/40"
              >
                ذخیره اطلاعات
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
