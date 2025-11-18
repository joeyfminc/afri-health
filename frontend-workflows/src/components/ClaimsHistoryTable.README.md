# ClaimsHistoryTable Component

A feature-rich, sortable, and paginated React table component for displaying Nigerian healthcare claims data with beautiful Tailwind CSS styling.

## Features

✅ **Sortable Columns** - Click any column header to sort ascending/descending  
✅ **Pagination** - Shows 10 claims per page (configurable) with smart pagination controls  
✅ **Responsive Design** - Mobile-friendly layout with horizontal scrolling  
✅ **Status Badges** - Color-coded status indicators (APPROVED, DENIED, PENDING, etc.)  
✅ **Currency Formatting** - Displays amounts in Nigerian Naira (₦) with proper formatting  
✅ **Date Formatting** - Human-readable service dates  
✅ **Interactive Rows** - Click rows to view claim details (optional callback)  
✅ **Empty State** - Friendly message when no claims are available  
✅ **Gradient Header** - Beautiful blue-to-indigo gradient with claim statistics  

## Installation

The component is located in `frontend-workflows/src/components/ClaimsHistoryTable.tsx` and requires:

- React 18.2+
- TypeScript 5.2+
- Tailwind CSS 3.4+

## Usage

### Basic Usage

```tsx
import ClaimsHistoryTable from './components/ClaimsHistoryTable';

const MyClaims = () => {
  const claims = [
    {
      claim_number: 'CLM-2024-001',
      hmo_id: 'HMO123',
      service_date: '2024-01-15',
      line_items: [
        { cpt_code: '99213', fee: 15000, quantity: 1 }
      ],
      status: 'APPROVED'
    },
    // ... more claims
  ];

  return <ClaimsHistoryTable claims={claims} />;
};
```

### With Custom Items Per Page

```tsx
<ClaimsHistoryTable 
  claims={claims} 
  itemsPerPage={20} 
/>
```

### With Click Handler

```tsx
const handleClaimClick = (claim) => {
  console.log('Claim clicked:', claim);
  // Navigate to detail page, open modal, etc.
};

<ClaimsHistoryTable 
  claims={claims} 
  onClaimClick={handleClaimClick}
/>
```

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `claims` | `NigerianClaim[]` | Yes | - | Array of claim objects to display |
| `itemsPerPage` | `number` | No | `10` | Number of claims to show per page |
| `onClaimClick` | `(claim: NigerianClaim) => void` | No | - | Callback when a claim row is clicked |

## NigerianClaim Interface

```typescript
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

interface LineItem {
  cpt_code: string;
  fee: number;
  quantity: number;
  diagnosis_code?: string;
  description?: string;
}
```

## Displayed Columns

| Column | Description | Sortable |
|--------|-------------|----------|
| **HMO ID** | Health Maintenance Organization identifier | ✅ |
| **Service Date** | Date when healthcare service was provided | ✅ |
| **Claim Total** | Calculated sum of all line items (fee × quantity) | ✅ |
| **Status** | Current claim status with color-coded badge | ✅ |
| **Actions** | "View Details" button | ❌ |

## Sorting Behavior

- **Initial State**: Table sorts by `service_date` in descending order (newest first)
- **Click Header**: First click sorts ascending, second click sorts descending
- **Visual Indicator**: Active sort column shows blue arrow icon (↑ or ↓)
- **Inactive Columns**: Show gray double-arrow icon (⇅)

### Sort Logic

- **HMO ID**: Alphabetical string comparison
- **Service Date**: Chronological (parses to Date timestamp)
- **Claim Total**: Numerical comparison of calculated totals
- **Status**: Alphabetical string comparison

## Pagination

- **Default Page Size**: 10 items
- **Smart Page Numbers**: Shows 1, ..., current-1, current, current+1, ..., last
- **Previous/Next Buttons**: Disabled when at first/last page
- **Results Counter**: Shows "Showing X to Y of Z results"
- **Ellipsis**: Appears when there are gaps in page numbers

## Status Badge Colors

| Status | Background | Text | Border |
|--------|-----------|------|--------|
| APPROVED | Green 100 | Green 800 | Green 200 |
| DENIED | Red 100 | Red 800 | Red 200 |
| PENDING | Yellow 100 | Yellow 800 | Yellow 200 |
| PROCESSING | Blue 100 | Blue 800 | Blue 200 |
| RESUBMITTED | Purple 100 | Purple 800 | Purple 200 |

## Styling

The component uses Tailwind CSS utility classes for styling:

- **Card**: `rounded-2xl shadow-xl border border-gray-100`
- **Header**: `bg-gradient-to-r from-blue-600 to-indigo-600`
- **Table**: Striped rows with `hover:bg-blue-50` effect
- **Responsive**: Horizontal scroll on mobile, full width on desktop

### Customization

To customize colors, modify the Tailwind classes in the component:

```tsx
// Change header gradient
<div className="bg-gradient-to-r from-green-600 to-emerald-600">

// Change hover effect
<tr className="hover:bg-green-50">
```

## Claim Total Calculation

The `calculateTotal()` function computes the sum of all line items:

```typescript
const total = claim.line_items.reduce((sum, item) => {
  return sum + (item.fee * item.quantity);
}, 0);
```

If `claim.total_amount` exists, it uses that value instead.

## Empty State

When no claims are provided:
- Shows a document icon
- Displays "No claims found" message
- Subtitle: "Claims will appear here once submitted"

## Demo Component

See `ClaimsHistoryTableDemo.tsx` for a complete working example with:
- 15 sample Nigerian healthcare claims
- Statistics cards showing status breakdown
- Modal dialog for viewing claim details
- Full integration with click handlers

## Running the Demo

```bash
# Navigate to frontend-workflows directory
cd frontend-workflows

# Install dependencies
npm install

# Run development server
npm run dev

# Open browser to http://localhost:5173
```

## Dependencies

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "typescript": "^5.2.2",
  "tailwindcss": "^3.4.0"
}
```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Accessibility

- ✅ Semantic HTML table structure
- ✅ Keyboard navigation support
- ✅ Focus visible on interactive elements
- ✅ Color contrast WCAG AA compliant
- ⚠️ Consider adding ARIA labels for screen readers

## Performance

- **useMemo**: Sorting and pagination are memoized for optimal performance
- **Key Props**: Uses `claim_id`, `claim_number`, or index for React keys
- **Large Datasets**: Tested with 1000+ claims without lag

## Future Enhancements

- [ ] Export to CSV/Excel
- [ ] Column visibility toggle
- [ ] Advanced filtering (by status, date range, HMO)
- [ ] Search functionality
- [ ] Bulk actions (approve/deny multiple claims)
- [ ] Keyboard shortcuts for pagination

## License

Part of the Nigerian Healthcare RCM Platform project.

## Support

For issues or questions, contact the development team.
