'use client';

import { useEffect, useState } from 'react';
import { Building2, X, MapPin, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { LABEL_STYLE, INPUT_STYLE } from '../styles';

export default function HCIFormModal({ isOpen, onClose, initialName, initialData, onSubmit }: any) {

  const [isLocating, setIsLocating] = useState(false);
  const [formData, setFormData] = useState({
    name: initialName || '',
    address: '',
    zip_code: '',
    phone: '',
    patients_general: '',
    patients_internist: '',
    patients_diabetic: '',
    vip_count: '',
    vvip_count: '',
    president_suite_count: '',
    remarks: '',
    segmentation: '',
    type: '',
    sub_type: '',
    type_of_governance: '',
    classification: '',
    primary_city: '',
  });

  useEffect(() => {
    console.log("initial data ",initialData)
    if (initialData) {
      // MODE EDIT: Mapping dari nama field API ke nama state Form
      setFormData({
        name: initialData.name || '',
        address: initialData.primary_address || '',
        zip_code: initialData.postal_code || '',
        phone: initialData.telephone || '',
        patients_general: initialData.patients_general || '',
        patients_internist: initialData.patients_internist || '',
        patients_diabetic: initialData.patients_diabetic || '',
        vip_count: initialData.vip_class || '',
        vvip_count: initialData.vvip_class || '',
        president_suite_count: initialData.suite_class || '',
        segmentation: initialData.segmentation || '',
        type: initialData.type || '',
        sub_type: initialData.sub_type || '',
        type_of_governance: initialData.type_of_governance || '',
        classification: initialData.classification || '',
        primary_city: initialData.primary_city || '',
        remarks: initialData.remarks || '' // Jika ada field remarks
      });
    } else {
      // MODE CREATE: Reset ke default / initialName search
      setFormData({
        name: initialName || '',
        address: '',
        zip_code: '',
        phone: '',
        patients_general: '',
        patients_internist: '',
        patients_diabetic: '',
        vip_count: '',
        vvip_count: '',
        president_suite_count: '',
        segmentation: '',
        type: '',
        sub_type: '',
        type_of_governance: '',
        classification: '',
        primary_city: '',
        remarks: ''
      });
    }
  }, [initialData, initialName, isOpen]);

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Browser tidak mendukung Geolocation");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          if (data && data.display_name) {
            setFormData(prev => ({
              ...prev,
              address: data.display_name,
              zip_code: data.address.postcode || prev.zip_code 
            }));
            toast.success("Alamat ditemukan!");
          } else {
            toast.error("Alamat tidak ditemukan");
          }
        } catch (error) {
          toast.error("Gagal mengambil detail alamat");
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        toast.error("Gagal mendapatkan lokasi GPS.");
      },
      { enableHighAccuracy: true }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Sertakan ID jika sedang dalam mode Edit
    onSubmit({ ...formData, id: initialData?.id });
  };

  const segmentationOpts = ['Mainstream', 'Premium'];
  const typeOpts = ['Hospital', 'Clinic', 'Pharmacy', 'Cooperative'];
  const subTypeOpts = ['General', 'Private', 'Military', 'Teaching'];
  const governanceOpts = ['Government', 'Private'];
  const classificationOpts = ['A', 'B', 'C', 'D'];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Building2 className="text-primary"/> {initialData ? 'Edit HCI' : 'Tambah HCI Baru'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20}/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* General Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                    <label className={LABEL_STYLE}>HCI Name</label>
                    <input name="name" value={formData.name} onChange={handleChange} className={INPUT_STYLE} required />
                </div>
                {/* Type & Sub Type */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Type</label>
                    <select name="type" value={formData.type} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                        <option value="">- Pilih -</option>
                        {typeOpts.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Sub Type</label>
                    <select name="sub_type" value={formData.sub_type} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                        <option value="">- Pilih -</option>
                        {subTypeOpts.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>

                {/* Segmentation & Governance */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Segmentation</label>
                    <select name="segmentation" value={formData.segmentation} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                        <option value="">- Pilih -</option>
                        {segmentationOpts.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
                 <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Type of Governance</label>
                    <select name="type_of_governance" value={formData.type_of_governance} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                        <option value="">- Pilih -</option>
                        {governanceOpts.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>

                {/* Classification & Primary City */}
                 <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Classification</label>
                    <select name="classification" value={formData.classification} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                        <option value="">- Pilih -</option>
                        {classificationOpts.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Primary City</label>
                    <input name="primary_city" value={formData.primary_city} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Contoh: Surabaya"/>
                </div>
                <div className="md:col-span-2">
                    <label className={LABEL_STYLE}>Primary Address Line 1</label>
                    <div className="relative">
                        <input 
                            name="address" 
                            value={formData.address} 
                            onChange={handleChange} 
                            className={`${INPUT_STYLE} pr-12`} // Tambah padding kanan agar teks tidak tertutup tombol
                            placeholder="Alamat lengkap..."
                            required 
                        />
                        <button 
                            type="button"
                            onClick={handleGetLocation}
                            disabled={isLocating}
                            title="Ambil lokasi saat ini"
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-primary hover:bg-green-50 rounded-lg transition-colors"
                        >
                            {isLocating ? <Loader2 size={18} className="animate-spin text-primary"/> : <MapPin size={18}/>}
                        </button>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">*Klik ikon pin untuk isi otomatis dari GPS</p>
                </div>
                <div>
                    <label className={LABEL_STYLE}>Zip/Postal Code</label>
                    <input name="zip_code" value={formData.zip_code} onChange={handleChange} className={INPUT_STYLE} />
                </div>
                <div>
                    <label className={LABEL_STYLE}>Telephone 1</label>
                    <input name="phone" value={formData.phone} onChange={handleChange} className={INPUT_STYLE} />
                </div>
            </div>

            {/* Patient Metrics */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <h4 className="font-bold text-gray-700 mb-3 text-sm">Estimasi Pasien (per bulan)</h4>
                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <label className={LABEL_STYLE}>General</label>
                        <input type="number" name="patients_general" value={formData.patients_general} onChange={handleChange} className={INPUT_STYLE} />
                    </div>
                    <div>
                        <label className={LABEL_STYLE}>Internist</label>
                        <input type="number" name="patients_internist" value={formData.patients_internist} onChange={handleChange} className={INPUT_STYLE} />
                    </div>
                    <div>
                        <label className={LABEL_STYLE}>Diabetic</label>
                        <input type="number" name="patients_diabetic" value={formData.patients_diabetic} onChange={handleChange} className={INPUT_STYLE} />
                    </div>
                </div>
            </div>

            {/* Room Metrics */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                <h4 className="font-bold text-gray-700 mb-3 text-sm">Jumlah Kamar</h4>
                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <label className={LABEL_STYLE}>VIP Class</label>
                        <input type="number" name="vip_count" value={formData.vip_count} onChange={handleChange} className={INPUT_STYLE} />
                    </div>
                    <div>
                        <label className={LABEL_STYLE}>VVIP Class</label>
                        <input type="number" name="vvip_count" value={formData.vvip_count} onChange={handleChange} className={INPUT_STYLE} />
                    </div>
                    <div>
                        <label className={LABEL_STYLE}>Presiden Suite</label>
                        <input type="number" name="president_suite_count" value={formData.president_suite_count} onChange={handleChange} className={INPUT_STYLE} />
                    </div>
                </div>
            </div>

            {/* Remarks */}
            <div>
                <label className={LABEL_STYLE}>Remarks / Catatan</label>
                <textarea name="remarks" value={formData.remarks} onChange={handleChange} rows={3} className={INPUT_STYLE}></textarea>
            </div>

            <div className="pt-4 border-t flex justify-end gap-3">
                <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-100 rounded-lg">Batal</button>
                <button type="submit" className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark">Simpan HCI</button>
            </div>
        </form>
      </div>
    </div>
  );
}