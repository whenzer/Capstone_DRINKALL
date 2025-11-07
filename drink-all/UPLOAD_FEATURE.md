# ID Upload Progress Indicator Feature

## Overview
This feature adds a beautiful, animated progress indicator for ID uploads that matches the luxury glass-morphism design aesthetic of the DrinkAll website.

## Features

### Visual Elements
- **Progress Modal**: Full-screen overlay with glass-morphism backdrop blur
- **Animated Progress Bar**: Golden gradient progress bar with shimmer effect
- **Upload Spinner**: Floating upload icon with pulse animation
- **Success Animation**: Checkmark circle animation upon completion
- **Percentage Display**: Real-time upload progress percentage

### User Experience
1. User clicks "Upload ID" in the user menu
2. Modal appears with animated entrance
3. Progress bar fills from 0% to 100% with smooth animations
4. Success state shows for 2 seconds with checkmark animation
5. Modal automatically closes after success state

### Design Details
- **Colors**: Golden (#d4af37) accents matching website theme
- **Backdrop**: Glass-morphism with blur effect
- **Animations**: Smooth Framer Motion transitions
- **Responsiveness**: Fully responsive on mobile and desktop

## Technical Implementation

### Files Modified
1. **GlobalHeader.tsx**: Added upload progress state and modal JSX; implemented real upload progress via XMLHttpRequest
2. **components.css**: Added comprehensive upload modal styles

### New State Variables
```typescript
const [uploadProgress, setUploadProgress] = useState(0);
const [uploadSuccess, setUploadSuccess] = useState(false);
```

### Progress Stages
- **0-30%**: File reading progress (FileReader.onprogress)
- **30-99%**: Actual upload progress mapped linearly from bytes sent (XMLHttpRequest.upload.onprogress)
- **100%**: Upload complete
- **Success State**: Shows for 2 seconds before closing

### How real progress works now
- We keep the backend contract unchanged (expects a base64 image string in JSON at `/protected/upload-id-card`).
- After reading the file as base64, we POST using `XMLHttpRequest` so we can tap into `xhr.upload.onprogress` events.
- Progress events are mapped to 40–95% while bytes are being sent; completion sets it to 100%.
- If the access token is expired (401/403), we automatically refresh using `${API_BASE_URL}/api/user/token` and retry once.

### CSS Classes
- `.upload-modal-overlay`: Full-screen backdrop
- `.upload-modal-content`: Main modal container
- `.upload-spinner`: Animated upload icon
- `.upload-progress-bar`: Progress bar container
- `.upload-progress-fill`: Animated fill bar
- `.upload-success-icon`: Checkmark SVG animation

## Browser Support
- Modern browsers with backdrop-filter support
- Fallback: Works without blur on older browsers
- Mobile: Fully responsive with touch-friendly design

## Future Enhancements
- [x] Actual progress tracking via XHR/fetch progress events
- [ ] Pause/resume upload functionality
- [ ] File preview before upload
- [ ] Multiple file upload support
- [ ] Drag and drop upload area
