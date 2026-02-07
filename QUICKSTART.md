# Quick Start Guide

## Installation & Development

1. **Install dependencies**:
```bash
npm install
```

2. **Start development server**:
```bash
npm run dev
```

3. **Open browser**: Navigate to `http://localhost:5173`

## Building for SCORM

1. **Build the application**:
```bash
npm run build
```

2. **Package for SCORM**:
   - Copy all files from `dist/` folder
   - Include `imsmanifest.xml` in the root
   - Zip the entire package
   - Upload to your LMS

## Testing Standalone (without LMS)

The application works perfectly outside an LMS using localStorage for persistence. Just run `npm run dev` and test all features.

## Testing in LMS

1. Package as SCORM 1.2 (see above)
2. Upload to your LMS
3. Launch the course
4. Verify:
   - Progress saves when navigating between levels
   - Score reports correctly
   - Completion status updates
   - Can resume from where you left off

## Key Features to Test

- ✅ Welcome screen navigation
- ✅ Level 1: Drag-and-drop timeline (must be in correct order)
- ✅ Level 2: Match concepts with examples
- ✅ Level 3: Answer quiz questions
- ✅ Final Challenge: Complete timed quiz
- ✅ Completion screen shows badges and certificate
- ✅ Progress bar updates in header
- ✅ Score accumulates throughout

## Customization

- **Content**: Edit `src/data/content.json`
- **Styling**: Modify CSS variables in `src/styles/base.css`
- **Points**: Adjust in `content.json` for each level

## Troubleshooting

- **SCORM not working**: Check browser console for errors. App falls back to localStorage automatically.
- **Styles not loading**: Ensure CSS files are imported in `index.html` and `main.jsx`
- **Build errors**: Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
