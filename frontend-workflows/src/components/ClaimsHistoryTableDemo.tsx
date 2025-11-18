/**
 * ClaimsHistoryTableDemo Component
 * 
 * Demonstrates the ClaimsHistoryTable component with sample Nigerian healthcare claims data
 */

import React, { useState } from 'react';
import ClaimsHistoryTable from './ClaimsHistoryTable';

interface LineItem {
  cpt_code: string;
  fee: number;
  quantity: number;
  diagnosis_code?: string;
  description?: string;
}

interface NigerianClaim {
  claim_id?: string;
  claim_number: string;
  hmo_id: string;
  provider_name?: string;
  provider_location?: string;
  provider_TIN?: string;
  patient_policy_number?: string;
  service_date: Date | string;
  line_items: LineItem[];
  status: 'PENDING' | 'APPROVED' | 'DENIED' | 'PROCESSING' | 'RESUBMITTED';
  total_amount?: number;
  created_at?: Date | string;
  updated_at?: Date | string;
}

// Sample Nigerian Healthcare Claims Data
const sampleClaims: NigerianClaim[] = [
  {
    claim_id: '1',
    claim_number: 'CLM-2024-001',
    hmo_id: 'HMO123',
    provider_name: 'Lagos University Teaching Hospital',
    provider_location: 'Lagos',
    provider_TIN: '12345678901',
    patient_policy_number: 'POL12345',
    service_date: '2024-01-15',
    line_items: [
      { cpt_code: '99213', fee: 15000, quantity: 1, diagnosis_code: 'J06.9', description: 'Office visit' },
      { cpt_code: '80053', fee: 8000, quantity: 1, diagnosis_code: 'Z00.00', description: 'Comprehensive metabolic panel' }
    ],
    status: 'APPROVED',
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-01-16T14:20:00Z'
  },
  {
    claim_id: '2',
    claim_number: 'CLM-2024-002',
    hmo_id: 'HMO456',
    provider_name: 'Federal Medical Centre Abuja',
    provider_location: 'Abuja',
    provider_TIN: '23456789012',
    patient_policy_number: 'POL67890',
    service_date: '2024-01-18',
    line_items: [
      { cpt_code: '99284', fee: 35000, quantity: 1, diagnosis_code: 'I10', description: 'Emergency visit' },
      { cpt_code: '71020', fee: 12000, quantity: 1, diagnosis_code: 'R05', description: 'Chest X-ray' }
    ],
    status: 'PENDING',
    created_at: '2024-01-18T08:15:00Z',
    updated_at: '2024-01-18T08:15:00Z'
  },
  {
    claim_id: '3',
    claim_number: 'CLM-2024-003',
    hmo_id: 'HMO789',
    provider_name: 'University College Hospital Ibadan',
    provider_location: 'Oyo',
    provider_TIN: '34567890123',
    patient_policy_number: 'POL24680',
    service_date: '2024-01-20',
    line_items: [
      { cpt_code: '99232', fee: 25000, quantity: 3, diagnosis_code: 'K35.80', description: 'Hospital inpatient visit' },
      { cpt_code: '44950', fee: 150000, quantity: 1, diagnosis_code: 'K35.80', description: 'Appendectomy' }
    ],
    status: 'APPROVED',
    created_at: '2024-01-20T09:00:00Z',
    updated_at: '2024-01-23T16:45:00Z'
  },
  {
    claim_id: '4',
    claim_number: 'CLM-2024-004',
    hmo_id: 'HMO234',
    provider_name: 'Murtala Muhammed Specialist Hospital',
    provider_location: 'Kano',
    provider_TIN: '45678901234',
    patient_policy_number: 'POL13579',
    service_date: '2024-01-22',
    line_items: [
      { cpt_code: '99214', fee: 18000, quantity: 1, diagnosis_code: 'E11.9', description: 'Office visit' },
      { cpt_code: '82947', fee: 5000, quantity: 1, diagnosis_code: 'E11.9', description: 'Glucose test' }
    ],
    status: 'DENIED',
    created_at: '2024-01-22T11:30:00Z',
    updated_at: '2024-01-24T10:00:00Z'
  },
  {
    claim_id: '5',
    claim_number: 'CLM-2024-005',
    hmo_id: 'HMO567',
    provider_name: 'National Hospital Abuja',
    provider_location: 'Abuja',
    provider_TIN: '56789012345',
    patient_policy_number: 'POL98765',
    service_date: '2024-01-25',
    line_items: [
      { cpt_code: '93000', fee: 10000, quantity: 1, diagnosis_code: 'I50.9', description: 'Electrocardiogram' },
      { cpt_code: '93306', fee: 25000, quantity: 1, diagnosis_code: 'I50.9', description: 'Echocardiogram' }
    ],
    status: 'PROCESSING',
    created_at: '2024-01-25T14:20:00Z',
    updated_at: '2024-01-25T14:20:00Z'
  },
  {
    claim_id: '6',
    claim_number: 'CLM-2024-006',
    hmo_id: 'HMO890',
    provider_name: 'Obafemi Awolowo University Teaching Hospital',
    provider_location: 'Osun',
    provider_TIN: '67890123456',
    patient_policy_number: 'POL11223',
    service_date: '2024-01-28',
    line_items: [
      { cpt_code: '99285', fee: 45000, quantity: 1, diagnosis_code: 'S06.0X0A', description: 'Critical care' },
      { cpt_code: '70450', fee: 30000, quantity: 1, diagnosis_code: 'S06.0X0A', description: 'CT scan head' }
    ],
    status: 'APPROVED',
    created_at: '2024-01-28T18:45:00Z',
    updated_at: '2024-01-30T09:30:00Z'
  },
  {
    claim_id: '7',
    claim_number: 'CLM-2024-007',
    hmo_id: 'HMO345',
    provider_name: 'Rivers State University Teaching Hospital',
    provider_location: 'Rivers',
    provider_TIN: '78901234567',
    patient_policy_number: 'POL44556',
    service_date: '2024-02-01',
    line_items: [
      { cpt_code: '59400', fee: 120000, quantity: 1, diagnosis_code: 'O80', description: 'Vaginal delivery' },
      { cpt_code: '99231', fee: 20000, quantity: 2, diagnosis_code: 'O80', description: 'Hospital care' }
    ],
    status: 'PENDING',
    created_at: '2024-02-01T20:00:00Z',
    updated_at: '2024-02-01T20:00:00Z'
  },
  {
    claim_id: '8',
    claim_number: 'CLM-2024-008',
    hmo_id: 'HMO678',
    provider_name: 'Ahmadu Bello University Teaching Hospital',
    provider_location: 'Kaduna',
    provider_TIN: '89012345678',
    patient_policy_number: 'POL77889',
    service_date: '2024-02-03',
    line_items: [
      { cpt_code: '99213', fee: 15000, quantity: 1, diagnosis_code: 'M79.3', description: 'Office visit' },
      { cpt_code: '97110', fee: 8000, quantity: 6, diagnosis_code: 'M79.3', description: 'Physical therapy' }
    ],
    status: 'RESUBMITTED',
    created_at: '2024-02-03T10:15:00Z',
    updated_at: '2024-02-05T13:40:00Z'
  },
  {
    claim_id: '9',
    claim_number: 'CLM-2024-009',
    hmo_id: 'HMO901',
    provider_name: 'University of Benin Teaching Hospital',
    provider_location: 'Edo',
    provider_TIN: '90123456789',
    patient_policy_number: 'POL99887',
    service_date: '2024-02-05',
    line_items: [
      { cpt_code: '99215', fee: 22000, quantity: 1, diagnosis_code: 'N18.3', description: 'Office visit complex' },
      { cpt_code: '80069', fee: 15000, quantity: 1, diagnosis_code: 'N18.3', description: 'Renal function panel' }
    ],
    status: 'APPROVED',
    created_at: '2024-02-05T11:20:00Z',
    updated_at: '2024-02-07T15:10:00Z'
  },
  {
    claim_id: '10',
    claim_number: 'CLM-2024-010',
    hmo_id: 'HMO112',
    provider_name: 'Nnamdi Azikiwe University Teaching Hospital',
    provider_location: 'Anambra',
    provider_TIN: '01234567890',
    patient_policy_number: 'POL55443',
    service_date: '2024-02-08',
    line_items: [
      { cpt_code: '99283', fee: 28000, quantity: 1, diagnosis_code: 'R07.9', description: 'Emergency visit' },
      { cpt_code: '93005', fee: 12000, quantity: 1, diagnosis_code: 'R07.9', description: 'ECG interpretation' }
    ],
    status: 'PENDING',
    created_at: '2024-02-08T16:30:00Z',
    updated_at: '2024-02-08T16:30:00Z'
  },
  {
    claim_id: '11',
    claim_number: 'CLM-2024-011',
    hmo_id: 'HMO223',
    provider_name: 'Jos University Teaching Hospital',
    provider_location: 'Plateau',
    provider_TIN: '11234567890',
    patient_policy_number: 'POL22334',
    service_date: '2024-02-10',
    line_items: [
      { cpt_code: '99212', fee: 12000, quantity: 1, diagnosis_code: 'J00', description: 'Office visit brief' },
      { cpt_code: '87880', fee: 6000, quantity: 1, diagnosis_code: 'J00', description: 'Rapid strep test' }
    ],
    status: 'APPROVED',
    created_at: '2024-02-10T09:45:00Z',
    updated_at: '2024-02-11T11:20:00Z'
  },
  {
    claim_id: '12',
    claim_number: 'CLM-2024-012',
    hmo_id: 'HMO334',
    provider_name: 'Federal Medical Centre Owerri',
    provider_location: 'Imo',
    provider_TIN: '22345678901',
    patient_policy_number: 'POL66778',
    service_date: '2024-02-12',
    line_items: [
      { cpt_code: '45378', fee: 80000, quantity: 1, diagnosis_code: 'K63.5', description: 'Colonoscopy' },
      { cpt_code: '88305', fee: 25000, quantity: 2, diagnosis_code: 'K63.5', description: 'Tissue examination' }
    ],
    status: 'DENIED',
    created_at: '2024-02-12T13:00:00Z',
    updated_at: '2024-02-14T10:15:00Z'
  },
  {
    claim_id: '13',
    claim_number: 'CLM-2024-013',
    hmo_id: 'HMO445',
    provider_name: 'Abia State University Teaching Hospital',
    provider_location: 'Abia',
    provider_TIN: '33456789012',
    patient_policy_number: 'POL88990',
    service_date: '2024-02-15',
    line_items: [
      { cpt_code: '99291', fee: 60000, quantity: 2, diagnosis_code: 'J96.00', description: 'Critical care first hour' },
      { cpt_code: '94002', fee: 15000, quantity: 1, diagnosis_code: 'J96.00', description: 'Ventilation management' }
    ],
    status: 'PROCESSING',
    created_at: '2024-02-15T19:30:00Z',
    updated_at: '2024-02-15T19:30:00Z'
  },
  {
    claim_id: '14',
    claim_number: 'CLM-2024-014',
    hmo_id: 'HMO556',
    provider_name: 'Ekiti State University Teaching Hospital',
    provider_location: 'Ekiti',
    provider_TIN: '44567890123',
    patient_policy_number: 'POL33221',
    service_date: '2024-02-18',
    line_items: [
      { cpt_code: '99213', fee: 15000, quantity: 1, diagnosis_code: 'I10', description: 'Office visit' },
      { cpt_code: '93000', fee: 10000, quantity: 1, diagnosis_code: 'I10', description: 'ECG' }
    ],
    status: 'APPROVED',
    created_at: '2024-02-18T10:00:00Z',
    updated_at: '2024-02-19T14:30:00Z'
  },
  {
    claim_id: '15',
    claim_number: 'CLM-2024-015',
    hmo_id: 'HMO667',
    provider_name: 'Usman Danfodiyo University Teaching Hospital',
    provider_location: 'Sokoto',
    provider_TIN: '55678901234',
    patient_policy_number: 'POL99881',
    service_date: '2024-02-20',
    line_items: [
      { cpt_code: '76805', fee: 20000, quantity: 1, diagnosis_code: 'Z34.90', description: 'Obstetric ultrasound' },
      { cpt_code: '99213', fee: 15000, quantity: 1, diagnosis_code: 'Z34.90', description: 'Prenatal visit' }
    ],
    status: 'PENDING',
    created_at: '2024-02-20T12:15:00Z',
    updated_at: '2024-02-20T12:15:00Z'
  }
];

const ClaimsHistoryTableDemo: React.FC = () => {
  const [selectedClaim, setSelectedClaim] = useState<NigerianClaim | null>(null);

  const handleClaimClick = (claim: NigerianClaim) => {
    setSelectedClaim(claim);
  };

  const closeModal = () => {
    setSelectedClaim(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Nigerian Healthcare Claims Dashboard
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Interactive table displaying claims from hospitals across Nigeria with sorting and pagination
          </p>
        </div>

        {/* Claims Table */}
        <ClaimsHistoryTable 
          claims={sampleClaims} 
          itemsPerPage={10}
          onClaimClick={handleClaimClick}
        />

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="text-sm font-semibold text-gray-600 uppercase">Approved</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {sampleClaims.filter(c => c.status === 'APPROVED').length}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
            <div className="text-sm font-semibold text-gray-600 uppercase">Pending</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {sampleClaims.filter(c => c.status === 'PENDING').length}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500">
            <div className="text-sm font-semibold text-gray-600 uppercase">Denied</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {sampleClaims.filter(c => c.status === 'DENIED').length}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="text-sm font-semibold text-gray-600 uppercase">Processing</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {sampleClaims.filter(c => c.status === 'PROCESSING').length}
            </div>
          </div>
        </div>
      </div>

      {/* Claim Details Modal */}
      {selectedClaim && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-6 text-white rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">Claim Details</h3>
                  <p className="text-blue-100 text-sm mt-1">{selectedClaim.claim_number}</p>
                </div>
                <button
                  onClick={closeModal}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Provider Info */}
              <div>
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-3">Provider Information</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Provider Name:</span>
                    <span className="font-semibold text-gray-900">{selectedClaim.provider_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-semibold text-gray-900">{selectedClaim.provider_location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">TIN:</span>
                    <span className="font-mono text-sm font-semibold text-gray-900">{selectedClaim.provider_TIN}</span>
                  </div>
                </div>
              </div>

              {/* Claim Info */}
              <div>
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-3">Claim Information</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">HMO ID:</span>
                    <span className="font-mono text-sm font-semibold text-gray-900">{selectedClaim.hmo_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Policy Number:</span>
                    <span className="font-mono text-sm font-semibold text-gray-900">{selectedClaim.patient_policy_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Service Date:</span>
                    <span className="font-semibold text-gray-900">
                      {new Date(selectedClaim.service_date).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      selectedClaim.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                      selectedClaim.status === 'DENIED' ? 'bg-red-100 text-red-800' :
                      selectedClaim.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {selectedClaim.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div>
                <h4 className="text-sm font-semibold text-gray-500 uppercase mb-3">Line Items</h4>
                <div className="space-y-3">
                  {selectedClaim.line_items.map((item, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-semibold text-gray-900">{item.description}</span>
                          <div className="text-sm text-gray-600 mt-1">
                            CPT: {item.cpt_code} | Diagnosis: {item.diagnosis_code}
                          </div>
                        </div>
                        <span className="font-semibold text-gray-900">₦{item.fee.toLocaleString()}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        Quantity: {item.quantity} × ₦{item.fee.toLocaleString()} = ₦{(item.fee * item.quantity).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
                  <span className="text-2xl font-bold text-blue-600">
                    ₦{selectedClaim.line_items.reduce((sum, item) => sum + (item.fee * item.quantity), 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 rounded-b-2xl flex justify-end">
              <button
                onClick={closeModal}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClaimsHistoryTableDemo;
