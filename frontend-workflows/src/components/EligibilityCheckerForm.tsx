/**
 * EligibilityCheckerForm Component
 * 
 * A modern, mobile-responsive form for checking patient eligibility
 * using Tailwind CSS for styling
 */

import React, { useState } from 'react';

interface EligibilityFormData {
  policyNumber: string;
  providerNPI: string;
}

interface EligibilityResponse {
  success: boolean;
  message: string;
  data?: {
    eligible: boolean;
    patient_name?: string;
    coverage_status?: string;
    hmo_name?: string;
  };
}

interface EligibilityCheckerFormProps {
  onSubmit?: (data: EligibilityFormData) => void;
  apiEndpoint?: string;
}

const EligibilityCheckerForm: React.FC<EligibilityCheckerFormProps> = ({ 
  onSubmit,
  apiEndpoint = '/api/eligibility/check'
}) => {
  // Form state
  const [formData, setFormData] = useState<EligibilityFormData>({
    policyNumber: '',
    providerNPI: ''
  });

  // Loading state
  const [isLoading, setIsLoading] = useState(false);

  // Validation state
  const [errors, setErrors] = useState<Partial<EligibilityFormData>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof EligibilityFormData, boolean>>>({});

  /**
   * Handle input change
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name as keyof EligibilityFormData]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  /**
   * Handle input blur (for validation)
   */
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name } = e.target;
    
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    validateField(name as keyof EligibilityFormData);
  };

  /**
   * Validate individual field
   */
  const validateField = (fieldName: keyof EligibilityFormData) => {
    let error = '';

    switch (fieldName) {
      case 'policyNumber':
        if (!formData.policyNumber.trim()) {
          error = 'Policy number is required';
        } else if (!/^[A-Z0-9]{1,15}$/i.test(formData.policyNumber)) {
          error = 'Policy number must be 1-15 alphanumeric characters';
        }
        break;

      case 'providerNPI':
        if (!formData.providerNPI.trim()) {
          error = 'Provider NPI is required';
        } else if (!/^\d{11}$/.test(formData.providerNPI)) {
          error = 'Provider NPI must be exactly 11 digits';
        }
        break;
    }

    setErrors(prev => ({
      ...prev,
      [fieldName]: error || undefined
    }));

    return !error;
  };

  /**
   * Validate entire form
   */
  const validateForm = (): boolean => {
    const policyValid = validateField('policyNumber');
    const npiValid = validateField('providerNPI');
    
    return policyValid && npiValid;
  };

  /**
   * Check eligibility via API
   */
  const checkEligibility = async () => {
    setIsLoading(true);

    try {
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          policy_number: formData.policyNumber,
          provider_npi: formData.providerNPI
        })
      });

      const data: EligibilityResponse = await response.json();

      if (response.ok && data.success) {
        // Success - show alert with positive message
        alert(`✅ Success!\n\n${data.message}${
          data.data ? `\n\nPatient: ${data.data.patient_name || 'N/A'}\nStatus: ${data.data.coverage_status || 'Active'}\nHMO: ${data.data.hmo_name || 'N/A'}` : ''
        }`);
      } else {
        // API returned error
        alert(`❌ Eligibility Check Failed\n\n${data.message || 'Unable to verify eligibility. Please try again.'}`);
      }
    } catch (error) {
      // Network or parsing error
      console.error('Eligibility check error:', error);
      alert(`❌ Error\n\nFailed to connect to eligibility service. Please check your connection and try again.\n\nDetails: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      policyNumber: true,
      providerNPI: true
    });

    // Validate form
    if (!validateForm()) {
      return;
    }

    // Call optional onSubmit callback if provided
    if (onSubmit) {
      onSubmit(formData);
    }

    // Make API request
    await checkEligibility();
  };

  /**
   * Check if form is valid and filled
   */
  const isFormValid = 
    formData.policyNumber.trim() !== '' &&
    formData.providerNPI.trim() !== '' &&
    Object.keys(errors).every(key => !errors[key as keyof EligibilityFormData]);

  return (
    <div className="w-full max-w-md mx-auto p-4">
      {/* Card Container */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-8 text-white">
          <div className="flex items-center justify-center mb-2">
            <svg 
              className="w-10 h-10" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-center">Eligibility Check</h2>
          <p className="text-blue-100 text-center text-sm mt-2">
            Verify patient coverage instantly
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="px-6 py-8 space-y-6">
          {/* Patient Policy Number Field */}
          <div className="space-y-2">
            <label 
              htmlFor="policyNumber" 
              className="block text-sm font-semibold text-gray-700"
            >
              Patient Policy Number
              <span className="text-red-500 ml-1">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                id="policyNumber"
                name="policyNumber"
                value={formData.policyNumber}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g., POL123XYZ456"
                maxLength={15}
                className={`
                  w-full px-4 py-3 rounded-lg border-2 
                  focus:outline-none focus:ring-2 transition-all duration-200
                  ${errors.policyNumber && touched.policyNumber
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
                    : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                  }
                  placeholder:text-gray-400 text-gray-900
                `}
              />
              {/* Input Icon */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg 
                  className={`w-5 h-5 ${
                    errors.policyNumber && touched.policyNumber 
                      ? 'text-red-400' 
                      : 'text-gray-400'
                  }`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" 
                  />
                </svg>
              </div>
            </div>
            {/* Error Message */}
            {errors.policyNumber && touched.policyNumber && (
              <p className="text-sm text-red-600 flex items-center mt-1">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path 
                    fillRule="evenodd" 
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" 
                    clipRule="evenodd" 
                  />
                </svg>
                {errors.policyNumber}
              </p>
            )}
            {/* Helper Text */}
            {!errors.policyNumber && (
              <p className="text-xs text-gray-500 mt-1">
                1-15 alphanumeric characters
              </p>
            )}
          </div>

          {/* Provider NPI Field */}
          <div className="space-y-2">
            <label 
              htmlFor="providerNPI" 
              className="block text-sm font-semibold text-gray-700"
            >
              Provider NPI (TIN)
              <span className="text-red-500 ml-1">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                id="providerNPI"
                name="providerNPI"
                value={formData.providerNPI}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g., 12345678901"
                maxLength={11}
                className={`
                  w-full px-4 py-3 rounded-lg border-2 
                  focus:outline-none focus:ring-2 transition-all duration-200
                  ${errors.providerNPI && touched.providerNPI
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
                    : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                  }
                  placeholder:text-gray-400 text-gray-900
                `}
              />
              {/* Input Icon */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg 
                  className={`w-5 h-5 ${
                    errors.providerNPI && touched.providerNPI 
                      ? 'text-red-400' 
                      : 'text-gray-400'
                  }`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" 
                  />
                </svg>
              </div>
            </div>
            {/* Error Message */}
            {errors.providerNPI && touched.providerNPI && (
              <p className="text-sm text-red-600 flex items-center mt-1">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path 
                    fillRule="evenodd" 
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" 
                    clipRule="evenodd" 
                  />
                </svg>
                {errors.providerNPI}
              </p>
            )}
            {/* Helper Text */}
            {!errors.providerNPI && (
              <p className="text-xs text-gray-500 mt-1">
                11-digit Tax Identification Number
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={!isFormValid || isLoading}
              className={`
                w-full py-3 px-6 rounded-lg font-semibold text-white
                transition-all duration-200 transform
                ${!isFormValid || isLoading
                  ? 'bg-gray-300 cursor-not-allowed opacity-60' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'
                }
                focus:outline-none focus:ring-4 focus:ring-blue-200
                flex items-center justify-center space-x-2
              `}
            >
              {isLoading ? (
                <>
                  <svg 
                    className="animate-spin h-5 w-5 text-white" 
                    fill="none" 
                    viewBox="0 0 24 24"
                  >
                    <circle 
                      className="opacity-25" 
                      cx="12" 
                      cy="12" 
                      r="10" 
                      stroke="currentColor" 
                      strokeWidth="4"
                    />
                    <path 
                      className="opacity-75" 
                      fill="currentColor" 
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Checking...</span>
                </>
              ) : (
                <>
                  <svg 
                    className="w-5 h-5" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
                    />
                  </svg>
                  <span>Check Eligibility</span>
                </>
              )}
            </button>
          </div>

          {/* Info Section */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <div className="flex items-start space-x-3 text-sm text-gray-600">
              <svg 
                className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" 
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path 
                  fillRule="evenodd" 
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" 
                  clipRule="evenodd" 
                />
              </svg>
              <p className="leading-relaxed">
                Verify patient eligibility in real-time before providing services. 
                Results typically appear within seconds.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EligibilityCheckerForm;
