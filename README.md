# ClearSign ASL Captions

A real-time American Sign Language (ASL) detection and captioning system built with Next.js, TensorFlow.js, and computer vision.

## 🚀 Features

### AI-Powered ASL Detection
- **Real-time hand gesture recognition** using TensorFlow.js
- **Computer vision analysis** for skin detection and gesture mapping
- **Live confidence scoring** and detection status
- **Performance monitoring** with latency tracking

### Supported Signs
- **ASL Alphabet**: A, B, C (expandable to full alphabet)
- **Common Phrases**: hello, thank you, please, yes, no
- **Basic Gestures**: help, good, bad, more, stop

### Technical Stack
- **Frontend**: Next.js 15, React 19, TypeScript
- **AI/ML**: TensorFlow.js, Computer Vision
- **UI**: shadcn/ui, Tailwind CSS
- **Real-time**: WebRTC, Canvas API

## 🎯 How to Use

### 1. Start the Application
```bash
pnpm install
pnpm dev
```

### 2. Access the Demo
1. Open `http://localhost:3000`
2. Click "Try Demo" to enter the demo room
3. Allow camera access when prompted

### 3. Test ASL Detection
1. **Enable your camera** using the video toggle
2. **Click "Start AI"** to begin real-time detection
3. **Show hand gestures** in the center of the camera view:
   - **Open hand** (high skin ratio): hello, thank you, B, C
   - **Closed hand** (medium skin ratio): A, yes, no
   - **No hand** (low skin ratio): no detection

### 4. Monitor Detection
- **ASL Detection Panel**: Shows status, confidence, and last detected sign
- **Performance Panel**: Displays latency and model status
- **Live Captions**: Real-time sign recognition overlay

## 🔧 Technical Implementation

### AI Detection Pipeline
1. **Video Capture**: WebRTC camera stream
2. **Frame Analysis**: Canvas-based image processing
3. **Skin Detection**: RGB pixel analysis for hand presence
4. **Gesture Classification**: TensorFlow.js neural network
5. **Result Output**: Real-time sign recognition

### Architecture
```
Video Stream → Canvas Processing → Skin Detection → AI Model → Sign Recognition
```

### Key Components
- `lib/asl-detector.ts`: Core AI detection engine
- `hooks/use-asl-detection.ts`: React hook for detection state
- `components/video-capture.tsx`: Video processing and AI integration
- `components/video-room.tsx`: Main interface with detection controls

## 🎨 Customization

### Adding New Signs
1. Update `aslVocabulary` in `lib/asl-detector.ts`
2. Add detection logic in `detectGestureFromImage()`
3. Train or update the TensorFlow.js model

### Improving Detection
- **Better Skin Detection**: Implement HSV color space analysis
- **Hand Landmarks**: Integrate MediaPipe Hands for precise tracking
- **Gesture Recognition**: Add more sophisticated computer vision algorithms
- **Model Training**: Use custom datasets for better accuracy

## 🚧 Current Limitations

- **Basic Detection**: Uses simplified skin detection rather than precise hand landmarks
- **Limited Vocabulary**: Currently supports basic signs and alphabet
- **Accuracy**: Detection accuracy depends on lighting and hand positioning
- **Performance**: Runs in browser, limited by device capabilities

## 🔮 Future Enhancements

- **MediaPipe Integration**: Add precise hand landmark detection
- **Pre-trained Models**: Integrate existing ASL recognition models
- **Sentence Recognition**: Support for full ASL sentences
- **Multi-hand Detection**: Recognize two-handed signs
- **Offline Support**: PWA with cached models

## 📝 Development

### Prerequisites
- Node.js 18+
- pnpm package manager
- Modern browser with WebRTC support

### Environment Setup
```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

### Project Structure
```
├── app/                    # Next.js app router
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── video-capture.tsx # Video processing
│   └── video-room.tsx    # Main interface
├── lib/                  # Utilities and AI
│   └── asl-detector.ts   # Core detection engine
├── hooks/                # Custom React hooks
└── public/               # Static assets
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

---

**Built with ❤️ using Next.js, TensorFlow.js, and modern web technologies** # clearsign
