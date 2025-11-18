/**
 * EligibilityCheckerDemo
 * 
 * Demo/Example usage of the EligibilityCheckerForm component
 * Shows how to integrate with API calls and handle responses
 */

import React, { useState } from 'react';
import EligibilityCheckerForm from './EligibilityCheckerForm';

interface EligibilityResult {
  isEligible: boolean;
  patientName?: string;
  hmoName?: string;
  coverageStatus?: string;
  effectiveDate?: string;
  expirationDate?: string;
  message?: string;
}

const EligibilityCheckerDemo: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * Handle form submission
   * In production, this would make an API call to check eligibility
   */
  const handleSubmit = async (data: { policyNumber: string; providerNPI: string }) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Simulate API call
      console.log('Checking eligibility for:', data);

      // In production, replace with actual API call:
      // const response = await fetch('/api/eligibility/check', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(data)
      // });
      // const result = await response.json();

      // Simulate delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock successful response
      setResult({
        isEligible: true,
        patientName: 'Chinedu Okafor',
        hmoName: 'Reliance HMO',
        coverageStatus: 'Active',
        effectiveDate: '2024-01-01',
        expirationDate: '2025-12-31',
        message: 'Patient is eligible for services'
      });
    } catch (err: any) {
      setError(err.message || 'An error occurred while checking eligibility');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Reset the form and results
   */
  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Nigerian Healthcare
            <span className="text-blue-600"> Eligibility Checker</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Verify patient insurance coverage in real-time before providing services
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Form Column */}
          <div>
            <EligibilityCheckerForm 
              onSubmit={handleSubmit} 
              isLoading={isLoading} 
            />
          </div>

          {/* Results Column */}
          <div>
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Eligibility Result
              </h3>

              {/* No Result State */}
              {!result && !error && !isLoading && (
                <div className="text-center py-12">
                  <svg 
                    className="w-20 h-20 text-gray-300 mx-auto mb-4" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={1.5} 
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
                    />
                  </svg>
                  <p className="text-gray-500">
                    Submit the form to check eligibility
                  </p>
                </div>
              )}

              {/* Loading State */}
              {isLoading && (
                <div className="text-center py-12">
                  <svg 
                    className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" 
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
                  <p className="text-gray-600 font-medium">
                    Checking eligibility...
                  </p>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                  <div className="flex items-start">
                    <svg 
                      className="w-6 h-6 text-red-500 flex-shrink-0 mr-3" 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                    >
                      <path 
                        fillRule="evenodd" 
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" 
                        clipRule="evenodd" 
                      />
                    </svg>
                    <div>
                      <h4 className="text-red-800 font-semibold mb-1">Error</h4>
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleReset}
                    className="mt-4 text-sm text-red-700 hover:text-red-800 font-medium"
                  >
                    Try again
                  </button>
                </div>
              )}

              {/* Success State */}
              {result && result.isEligible && (
                <div className="space-y-4">
                  {/* Success Banner */}
                  <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                    <div className="flex items-center">
                      <svg 
                        className="w-6 h-6 text-green-500 mr-3" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path 
                          fillRule="evenodd" 
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                          clipRule="evenodd" 
                        />
                      </svg>
                      <div>
                        <h4 className="text-green-800 font-semibold">Eligible</h4>
                        <p className="text-green-700 text-sm">{result.message}</p>
                      </div>
                    </div>
                  </div>

                  {/* Patient Details */}
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600 font-medium">Patient Name:</span>
                      <span className="text-gray-900 font-semibold">{result.patientName}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600 font-medium">HMO:</span>
                      <span className="text-gray-900 font-semibold">{result.hmoName}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600 font-medium">Coverage Status:</span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {result.coverageStatus}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600 font-medium">Effective Date:</span>
                      <span className="text-gray-900">{result.effectiveDate}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-gray-600 font-medium">Expiration Date:</span>
                      <span className="text-gray-900">{result.expirationDate}</span>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={handleReset}
                    className="w-full mt-6 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
                  >
                    Check Another Patient
                  </button>
                </div>
              )}
            </div>

            {/* Info Card */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <svg 
                  className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path 
                    fillRule="evenodd" 
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" 
                    clipRule="evenodd" 
                  />
                </svg>
                <div className="text-sm text-blue-800">
                  <p className="font-semibold mb-1">How it works</p>
                  <ul className="space-y-1 text-blue-700">
                    <li>• Enter patient policy number</li>
                    <li>• Enter provider NPI/TIN</li>
                    <li>• Get real-time eligibility status</li>
                    <li>• Proceed with confidence</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EligibilityCheckerDemo;
