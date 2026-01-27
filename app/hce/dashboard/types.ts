export interface UserProfile {
  name: string;
  email: string;
  username: string;
  hce: {
    territory : string;
    position : string;
    reporting : string;
    region : string;
    area : string;
  }
}

export interface HCIData {
  id: number | string; // string jika "New" (temporary ID)
  hce_id?: number;
  name: string;
  primary_address: string | null;
  postal_code: string | null;
  patients_general: number | string;
  patients_internist: number | string;
  patients_diabetic: number | string;
  telephone: string | null;
  vip_class: number | string;
  vvip_class: number | string;
  suite_class: number | string;
  segmentation: string | null,
  type: string | null,
  sub_type: string | null,
  type_of_governance: string | null,
  classification: string | null,
  primary_city: string | null,
  remarks: string | null,
  hce_name: string | null,
  hce_territory: string | null,
  hce_position: string | null,
  hce_reporting: string | null,
  hce_region: string | null,
  hce_area: string | null,
  isNew?: boolean; // Flag untuk frontend
}

export interface HCPData {
  id: number | string;
  hce_id?: number;
  hci_id?: number;
  name: string;
  type_hcp: string; // Doctor / Non Doctor
  type: string; // Job (Doctor, Nutritionist, etc)
  primary_parent: string;
  speciality_1: string | null;
  speciality_2: string | null;
  classification: string | null;
  segmentation: string | null;
  primary_city: string | null;
  primary_address: string | null;
  telephone: string | null;
  patients: number | string;
  hce_name: string | null,
  hce_territory: string | null,
  hce_position: string | null,
  hce_reporting: string | null,
  hce_region: string | null,
  hce_area: string | null,
  isNew?: boolean; // Flag untuk frontend
}

export interface VisitHistory {
    id: number;
    insight: string;
    next_plan: string;
    latitude: string;
    longitude: string;
    created_at: string;
    hcp: {
      id: number;
      visit_id: number;
      name: string;
      type_hcp: string;
      primary_address: string | null;
      type: string | null;
      speciality_1: string | null;
      speciality_2: string | null;
      classification: string | null;
      segmentation: string | null;
      primary_city: string | null;
      telephone: string | null;
      total_vf: string | null;
      patients: string | null;
      primary_parent: string | null;
      status: string | null;
      created_at: string | null;
      updated_at: string | null;
      hce_name: string | null,
      hce_territory: string | null,
      hce_position: string | null,
      hce_reporting: string | null,
      hce_region: string | null,
      hce_area: string | null,
};
    hci: {
        name: string;
    };
}