# API Integration - EligibilityCheckerForm

## Overview

The `EligibilityCheckerForm` component now includes full API integration for checking patient eligibility in real-time.

## Endpoint

**POST** `/api/eligibility/check`

The endpoint can be customized via the `apiEndpoint` prop.

## Request Format

```json
{
  "policy_number": "POL12345",
  "provider_npi": "12345678901"
}
```

### Request Fields

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| `policy_number` | string | Patient's policy number | 1-15 alphanumeric characters |
| `provider_npi` | string | Provider's NPI/TIN | Exactly 11 digits |

## Expected Response Format

### Success Response

```json
{
  "success": true,
  "message": "Patient is eligible for coverage",
  "data": {
    "eligible": true,
    "patient_name": "John Doe",
    "coverage_status": "Active",
    "hmo_name": "ABC Health HMO"
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Patient policy not found or coverage has expired"
}
```

## Response Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `success` | boolean | Yes | Indicates if the request was successful |
| `message` | string | Yes | Human-readable message about eligibility status |
| `data` | object | No | Additional patient information (only on success) |
| `data.eligible` | boolean | No | Whether patient is eligible |
| `data.patient_name` | string | No | Patient's full name |
| `data.coverage_status` | string | No | Coverage status (e.g., "Active", "Pending") |
| `data.hmo_name` | string | No | Name of the HMO provider |

## Component Usage

### Basic Usage

```tsx
import EligibilityCheckerForm from './components/EligibilityCheckerForm';

function App() {
  return <EligibilityCheckerForm />;
}
```

### With Custom Endpoint

```tsx
<EligibilityCheckerForm 
  apiEndpoint="https://api.yourdomain.com/v1/eligibility/check"
/>
```

### With Callback

```tsx
const handleSubmit = (data) => {
  console.log('Form submitted:', data);
  // Additional logic before API call
};

<EligibilityCheckerForm 
  onSubmit={handleSubmit}
/>
```

## User Experience Flow

1. **User fills form** - Enters policy number and provider NPI
2. **Real-time validation** - Fields validated on blur
3. **Submit** - User clicks "Check Eligibility" button
4. **Loading state** - Button shows spinner and "Checking..." text
5. **API request** - POST request sent to `/api/eligibility/check`
6. **Response handling**:
   - **Success**: Alert with ✅ icon, success message, and patient details
   - **Error**: Alert with ❌ icon and error message
   - **Network error**: Alert with connection error details

## Loading States

### Before Submit
- Button text: "Check Eligibility"
- Button icon: Checkmark circle
- Button state: Enabled (if form valid)

### During API Request
- Button text: "Checking..."
- Button icon: Spinning loader
- Button state: Disabled
- Cursor: Not-allowed

### After Response
- Button returns to initial state
- Alert dialog displays result
- Form fields remain filled (user can edit and resubmit)

## Error Handling

### Network Errors
If the fetch request fails (network down, CORS, timeout):
```
❌ Error

Failed to connect to eligibility service. 
Please check your connection and try again.

Details: Failed to fetch
```

### API Errors
If the API returns an error response:
```
❌ Eligibility Check Failed

Patient policy not found or coverage has expired
```

### Validation Errors
Client-side validation prevents submission:
- Empty fields → Button disabled
- Invalid format → Error message shown
- Fields must pass validation before API call

## HTTP Status Codes

| Status Code | Meaning | Component Behavior |
|-------------|---------|-------------------|
| 200 | Success | Shows success alert with patient info |
| 400 | Bad Request | Shows error alert with validation message |
| 404 | Not Found | Shows error alert (policy/provider not found) |
| 500 | Server Error | Shows error alert with server error message |
| Network Error | Connection failed | Shows network error alert |

## Alert Examples

### Success Alert
```
✅ Success!

Patient is eligible for coverage

Patient: John Doe
Status: Active
HMO: ABC Health HMO
```

### Error Alert
```
❌ Eligibility Check Failed

Patient policy not found or coverage has expired
```

### Network Error Alert
```
❌ Error

Failed to connect to eligibility service. 
Please check your connection and try again.

Details: Failed to fetch
```

## Implementation Details

### Fetch Configuration

```typescript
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
```

### State Management

```typescript
// Loading state
const [isLoading, setIsLoading] = useState(false);

// Before request
setIsLoading(true);

// After response (success or error)
setIsLoading(false);
```

### Error Boundaries

The component includes:
- Try-catch for network errors
- Response status checking
- JSON parsing error handling
- Console error logging for debugging

## Security Considerations

### Current Implementation
- ✅ Uses HTTPS in production (recommended)
- ✅ Content-Type: application/json header
- ✅ Client-side validation before API call
- ✅ No sensitive data in console logs (only errors)

### Recommendations for Production
- 🔒 Add authentication headers (Bearer token)
- 🔒 Implement CSRF protection
- 🔒 Rate limiting on API endpoint
- 🔒 Input sanitization on backend
- 🔒 Use environment variables for API endpoint

### Example with Authentication

```typescript
const response = await fetch(apiEndpoint, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${authToken}`
  },
  body: JSON.stringify({
    policy_number: formData.policyNumber,
    provider_npi: formData.providerNPI
  })
});
```

## Testing

### Manual Testing Checklist
- [ ] Valid form submission shows loading state
- [ ] Success response displays alert with patient info
- [ ] Error response displays error alert
- [ ] Network error displays connection error
- [ ] Button disables during loading
- [ ] Form can be resubmitted after response
- [ ] Validation prevents invalid submissions

### Mock API Response

For testing without backend:

```typescript
// Mock successful response
const mockSuccessResponse = {
  success: true,
  message: "Patient is eligible for coverage",
  data: {
    eligible: true,
    patient_name: "John Doe",
    coverage_status: "Active",
    hmo_name: "ABC Health HMO"
  }
};

// Mock error response
const mockErrorResponse = {
  success: false,
  message: "Patient policy not found"
};
```

## Browser Compatibility

The component uses:
- **Fetch API** - Supported in all modern browsers
- **Async/Await** - ES2017 (widely supported)
- **Native Alerts** - Universal browser support

### Polyfills
For older browsers, consider:
- `whatwg-fetch` for Fetch API
- `core-js` for async/await

## Future Enhancements

- [ ] Replace native alerts with custom modal component
- [ ] Add retry logic for failed requests
- [ ] Implement request timeout handling
- [ ] Add request cancellation on unmount
- [ ] Cache recent eligibility checks
- [ ] Add loading progress indicator
- [ ] Implement debouncing for rapid submissions
- [ ] Add analytics tracking for API calls

## Support

For issues related to API integration, check:
1. Network tab in browser DevTools
2. Console logs for error details
3. API endpoint availability
4. CORS configuration on backend
5. Request/response format validation

## Related Files

- `frontend-workflows/src/components/EligibilityCheckerForm.tsx` - Main component
- `frontend-workflows/src/components/EligibilityCheckerDemo.tsx` - Demo with mock states
- `backend/src/controllers/eligibility.controller.ts` - API endpoint (to be created)

## License

Part of the Nigerian Healthcare RCM Platform project.
