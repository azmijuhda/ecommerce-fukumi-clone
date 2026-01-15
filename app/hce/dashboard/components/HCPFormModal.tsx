'use client';

import { useEffect, useState } from 'react';
import { Stethoscope, X, MapPin, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { LABEL_STYLE, INPUT_STYLE } from '../styles';

export default function HCPFormModal({ isOpen, onClose, initialName, parentHCI, initialData, onSubmit }: any) {

  const [isLocating, setIsLocating] = useState(false);
  const [formData, setFormData] = useState({
    name: initialName || '',
    primary_parent: parentHCI?.type || '',
    hci_name: parentHCI?.name || '',
    type: '',
    specialty_1: '',
    specialty_2: '',
    classification: '',
    segmentation: '',
    patient_count: '',
    primary_city: '',
    address: '',
    phone: '',
    email: '',
    birthdate: '',
    personal_style: '',
    type_hcp: ''
  });

  useEffect(() => {
    if (initialData) {
        // MODE EDIT
        setFormData({
            name: initialData.name || '',
            primary_parent: initialData.primary_parent || 'Hospital',
            // Jika ada data parent dari API, pakai itu. Jika tidak, pakai placeholder
            hci_name: initialData.hci_name || parentHCI?.name || '', 
            type: initialData.type || 'Doctor',
            specialty_1: initialData.speciality_1 || '',
            specialty_2: initialData.speciality_2 || '',
            classification: initialData.classification || 'A',
            segmentation: initialData.segmentation || '',
            patient_count: initialData.patients || '', // Mapping 'patients' -> 'patient_count'
            primary_city: initialData.primary_city || '',
            address: initialData.primary_address || '', // Mapping 'primary_address' -> 'address'
            phone: initialData.telephone || '',
            email: initialData.email || '',
            birthdate: initialData.birthdate || '',
            personal_style: initialData.personal_style || '',
            type_hcp: initialData.type_hcp || 'Doctor'
        });
    } else {
        // MODE CREATE
        setFormData({
            name: initialName || '',
            primary_parent: parentHCI?.type || 'Hospital',
            hci_name: parentHCI?.name || '',
            type: 'Doctor',
            specialty_1: '',
            specialty_2: '',
            classification: 'A',
            segmentation: '',
            patient_count: '',
            primary_city: '',
            address: '',
            phone: '',
            email: '',
            birthdate: '',
            personal_style: '',
            type_hcp: 'Doctor'
        });
    }
  }, [initialData, initialName, parentHCI, isOpen]);

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          if (data && data.display_name) {
            setFormData(prev => ({ ...prev, address: data.display_name }));
            toast.success("Alamat HCP ditemukan!");
          }
        } catch (e) { toast.error("Gagal ambil lokasi"); } 
        finally { setIsLocating(false); }
    }, () => { setIsLocating(false); toast.error("GPS Error"); });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, id: initialData?.id });
  };

  // Options List
  const parentTypes = ['Hospital', 'Clinic', 'Cooperative', 'Pharmacy'];
  const hcpTypes = ['Doctor', 'Nutritionist', 'Pharmacist', 'Other'];
  const specialties = ['Nutritionist', 'Internist', 'General', 'Clinical Nutritiont', 'Pharmacist', 'KDEM', 'KOM', 'KR', 'KAI', 'KGEH', 'Other'];
  const segmentations = ['KDME', 'Gate Keeper', 'Influencer', 'KDMA'];
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Stethoscope className="text-blue-600"/> {initialData ? 'Edit HCP' : 'Tambah HCP Baru'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20}/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
            
            {/* Context Info */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 grid grid-cols-2 gap-4">
                <div>
                    <label className={`${LABEL_STYLE} text-blue-800`}>Name HCI (Parent)</label>
                    <input value={formData.hci_name} disabled className={`${INPUT_STYLE} bg-gray-100 text-gray-500 cursor-not-allowed`} />
                </div>
                <div>
                    <label className={LABEL_STYLE}>Primary Parent Type</label>
                    <select name="primary_parent" value={formData.primary_parent} onChange={handleChange} className={INPUT_STYLE}>
                        <option value="">- Pilih -</option>
                        {parentTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
            </div>

            {/* Personal Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                    <label className={LABEL_STYLE}>Name HCP (Lengkap dengan Gelar)</label>
                    <input name="name" value={formData.name} onChange={handleChange} className={INPUT_STYLE} required />
                </div>
                
                {/* Type & Specialties */}
                <div>
                    <label className={LABEL_STYLE}>Type (Job)</label>
                    <select name="type" value={formData.type} onChange={handleChange} className={INPUT_STYLE}>
                        <option value="">- Pilih -</option>
                         {hcpTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
                <div>
                    <label className={LABEL_STYLE}>Type HCP</label>
                     <select name="type_hcp" value={formData.type_hcp} onChange={handleChange} className={INPUT_STYLE}>
                        <option value="">- Pilih -</option>
                        <option value="Doctor">Doctor</option>
                        <option value="Non Doctor">Non Doctor</option>
                    </select>
                </div>

                <div>
                    <label className={LABEL_STYLE}>Specialty 1</label>
                    <select name="specialty_1" value={formData.specialty_1} onChange={handleChange} className={INPUT_STYLE}>
                        <option value="">- Pilih -</option>
                        {specialties.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
                <div>
                    <label className={LABEL_STYLE}>Specialty 2</label>
                    <select name="specialty_2" value={formData.specialty_2} onChange={handleChange} className={INPUT_STYLE}>
                        <option value="">- Pilih -</option>
                        {specialties.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>

                {/* Classification & Segmen */}
                <div>
                    <label className={LABEL_STYLE}>Classification</label>
                    <select name="classification" value={formData.classification} onChange={handleChange} className={INPUT_STYLE}>
                        <option value="">- Pilih -</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                    </select>
                </div>
                <div>
                    <label className={LABEL_STYLE}>Segmentation</label>
                    <select name="segmentation" value={formData.segmentation} onChange={handleChange} className={INPUT_STYLE}>
                         <option value="">- Pilih -</option>
                        {segmentations.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>

                 <div>
                    <label className={LABEL_STYLE}># of Patients (Monthly)</label>
                    <input type="number" name="patient_count" value={formData.patient_count} onChange={handleChange} className={INPUT_STYLE} />
                </div>
            </div>

            {/* Contact Info */}
            <h4 className="font-bold text-gray-700 pt-4 border-t">Kontak & Personal</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className={LABEL_STYLE}>Primary City</label>
                    <input name="primary_city" value={formData.primary_city} onChange={handleChange} className={INPUT_STYLE} />
                </div>
                <div>
                    <label className={LABEL_STYLE}>Primary Address Line 1</label>
                    <div className="relative">
                        <input 
                            name="address" 
                            value={formData.address} 
                            onChange={handleChange} 
                            className={`${INPUT_STYLE} pr-10`}  
                            placeholder="Alamat HCP..."
                        />
                         <button 
                            type="button"
                            onClick={handleGetLocation}
                            disabled={isLocating}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                            {isLocating ? <Loader2 size={18} className="animate-spin text-blue-600"/> : <MapPin size={18}/>}
                        </button>
                    </div>
                </div>
                <div>
                    <label className={LABEL_STYLE}>Telephone 1</label>
                    <input name="phone" value={formData.phone} onChange={handleChange} className={INPUT_STYLE} />
                </div>
                 <div>
                    <label className={LABEL_STYLE}>Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} className={INPUT_STYLE} />
                </div>
                 <div>
                    <label className={LABEL_STYLE}>Birthdate</label>
                    <input type="date" name="birthdate" value={formData.birthdate} onChange={handleChange} className={INPUT_STYLE} />
                </div>
                 <div>
                    <label className={LABEL_STYLE}>Personal Style</label>
                    <input name="personal_style" value={formData.personal_style} onChange={handleChange} className={INPUT_STYLE} placeholder="e.g. Formal, Casual" />
                </div>
            </div>

            <div className="pt-4 border-t flex justify-end gap-3">
                <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-100 rounded-lg">Batal</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700">Simpan HCP</button>
            </div>
        </form>
      </div>
    </div>
  );
}