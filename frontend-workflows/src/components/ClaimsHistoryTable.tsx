/**
 * ClaimsHistoryTable Component
 * 
 * A sortable, paginated table displaying Nigerian healthcare claims
 * with clean Tailwind CSS styling
 */

import React, { useState, useMemo } from 'react';

// Nigerian Claim interface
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

interface ClaimsHistoryTableProps {
  claims: NigerianClaim[];
  itemsPerPage?: number;
  onClaimClick?: (claim: NigerianClaim) => void;
}

type SortField = 'hmo_id' | 'service_date' | 'claim_total' | 'status';
type SortDirection = 'asc' | 'desc';

const ClaimsHistoryTable: React.FC<ClaimsHistoryTableProps> = ({
  claims,
  itemsPerPage = 10,
  onClaimClick
}) => {
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  
  // Sorting state
  const [sortField, setSortField] = useState<SortField>('service_date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  /**
   * Calculate claim total from line items
   */
  const calculateTotal = (claim: NigerianClaim): number => {
    if (claim.total_amount) return claim.total_amount;
    return claim.line_items.reduce((total, item) => {
      return total + (item.fee * item.quantity);
    }, 0);
  };

  /**
   * Handle sort column click
   */
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle direction if same field
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // New field, default to ascending
      setSortField(field);
      setSortDirection('asc');
    }
  };

  /**
   * Sort and paginate claims
   */
  const { sortedClaims, totalPages } = useMemo(() => {
    // Sort claims
    const sorted = [...claims].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortField) {
        case 'hmo_id':
          aValue = a.hmo_id;
          bValue = b.hmo_id;
          break;
        case 'service_date':
          aValue = new Date(a.service_date).getTime();
          bValue = new Date(b.service_date).getTime();
          break;
        case 'claim_total':
          aValue = calculateTotal(a);
          bValue = calculateTotal(b);
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    // Calculate total pages
    const pages = Math.ceil(sorted.length / itemsPerPage);

    return { sortedClaims: sorted, totalPages: pages };
  }, [claims, sortField, sortDirection, itemsPerPage]);

  /**
   * Get current page claims
   */
  const currentClaims = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return sortedClaims.slice(startIndex, endIndex);
  }, [sortedClaims, currentPage, itemsPerPage]);

  /**
   * Format date for display
   */
  const formatDate = (date: Date | string): string => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  /**
   * Format currency (Naira)
   */
  const formatCurrency = (amount: number): string => {
    return `₦${amount.toLocaleString()}`;
  };

  /**
   * Get status badge color
   */
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'DENIED':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'RESUBMITTED':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  /**
   * Render sort icon
   */
  const SortIcon: React.FC<{ field: SortField }> = ({ field }) => {
    if (sortField !== field) {
      return (
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }

    return sortDirection === 'asc' ? (
      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  /**
   * Handle page change
   */
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  /**
   * Get page numbers to display
   */
  const getPageNumbers = (): number[] => {
    const pages: number[] = [];
    const maxPagesToShow = 5;
    
    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, currentPage - 1, currentPage, currentPage + 1, totalPages);
      }
    }
    
    return pages;
  };

  return (
    <div className="w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div>
              <h2 className="text-2xl font-bold">Claims History</h2>
              <p className="text-blue-100 text-sm">{claims.length} total claims</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-blue-100">Page {currentPage} of {totalPages}</p>
            <p className="text-xs text-blue-200">Showing {currentClaims.length} of {claims.length}</p>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Table Header */}
          <thead className="bg-gray-50 border-b-2 border-gray-200">
            <tr>
              {/* HMO ID Column */}
              <th className="px-6 py-4 text-left">
                <button
                  onClick={() => handleSort('hmo_id')}
                  className="flex items-center space-x-2 font-semibold text-gray-700 hover:text-blue-600 transition-colors duration-200"
                >
                  <span>HMO ID</span>
                  <SortIcon field="hmo_id" />
                </button>
              </th>

              {/* Service Date Column */}
              <th className="px-6 py-4 text-left">
                <button
                  onClick={() => handleSort('service_date')}
                  className="flex items-center space-x-2 font-semibold text-gray-700 hover:text-blue-600 transition-colors duration-200"
                >
                  <span>Service Date</span>
                  <SortIcon field="service_date" />
                </button>
              </th>

              {/* Claim Total Column */}
              <th className="px-6 py-4 text-left">
                <button
                  onClick={() => handleSort('claim_total')}
                  className="flex items-center space-x-2 font-semibold text-gray-700 hover:text-blue-600 transition-colors duration-200"
                >
                  <span>Claim Total</span>
                  <SortIcon field="claim_total" />
                </button>
              </th>

              {/* Status Column */}
              <th className="px-6 py-4 text-left">
                <button
                  onClick={() => handleSort('status')}
                  className="flex items-center space-x-2 font-semibold text-gray-700 hover:text-blue-600 transition-colors duration-200"
                >
                  <span>Status</span>
                  <SortIcon field="status" />
                </button>
              </th>

              {/* Actions Column */}
              <th className="px-6 py-4 text-center">
                <span className="font-semibold text-gray-700">Actions</span>
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-gray-100">
            {currentClaims.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-500 font-medium">No claims found</p>
                    <p className="text-gray-400 text-sm mt-1">Claims will appear here once submitted</p>
                  </div>
                </td>
              </tr>
            ) : (
              currentClaims.map((claim, index) => (
                <tr
                  key={claim.claim_id || claim.claim_number || index}
                  className="hover:bg-blue-50 transition-colors duration-150 cursor-pointer"
                  onClick={() => onClaimClick && onClaimClick(claim)}
                >
                  {/* HMO ID */}
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm text-gray-900">{claim.hmo_id}</span>
                  </td>

                  {/* Service Date */}
                  <td className="px-6 py-4">
                    <span className="text-gray-700">{formatDate(claim.service_date)}</span>
                  </td>

                  {/* Claim Total */}
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(calculateTotal(claim))}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(claim.status)}`}
                    >
                      {claim.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onClaimClick && onClaimClick(claim);
                      }}
                      className="text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors duration-200"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            {/* Results Info */}
            <div className="text-sm text-gray-600">
              Showing <span className="font-semibold">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className="font-semibold">
                {Math.min(currentPage * itemsPerPage, claims.length)}
              </span>{' '}
              of <span className="font-semibold">{claims.length}</span> results
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center space-x-2">
              {/* Previous Button */}
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                  currentPage === 1
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-300'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Page Numbers */}
              {getPageNumbers().map((pageNum, idx, arr) => {
                // Show ellipsis if there's a gap
                const showEllipsis = idx > 0 && pageNum - arr[idx - 1] > 1;
                
                return (
                  <React.Fragment key={pageNum}>
                    {showEllipsis && (
                      <span className="px-2 text-gray-400">...</span>
                    )}
                    <button
                      onClick={() => goToPage(pageNum)}
                      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-300'
                      }`}
                    >
                      {pageNum}
                    </button>
                  </React.Fragment>
                );
              })}

              {/* Next Button */}
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-3 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                  currentPage === totalPages
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-300'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClaimsHistoryTable;
