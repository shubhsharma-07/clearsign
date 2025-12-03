# Hand Gesture Detection Guide

## 🎯 How to Test Real ASL Detection

The system now uses **real computer vision** to detect hand gestures instead of random words. Here's how to test it:

### 1. **Start the Application**
```bash
pnpm dev
```
Open `http://localhost:3000` and click "Try Demo"

### 2. **Enable Debug Mode**
- Click the **eye icon** (👁️) next to "Start Detection" to see real-time AI analysis
- This shows you exactly what the AI is detecting

### 3. **Test Different Hand Gestures**

#### **Fist (Letter A)**
- Make a **closed fist** with your thumb on the side
- Should detect: **"A"** with 85% confidence
- Debug shows: Finger Count = 0, High compactness

#### **Open Hand (Letter B)**
- Extend **all fingers** with thumb tucked
- Should detect: **"B"** with 85% confidence  
- Debug shows: Finger Count = 5, High skin ratio

#### **Curved Hand (Letter C)**
- Curve your fingers like a "C" shape
- Should detect: **"C"** with 80% confidence
- Debug shows: Finger Count = 4-5, Medium aspect ratio

#### **Pointing (Hello/No)**
- Extend **only your index finger**
- Should detect: **"hello"** or **"no"** with 75-80% confidence
- Debug shows: Finger Count = 1

#### **Peace Sign (Letter V)**
- Extend **index and middle fingers**
- Should detect: **"V"** with 75% confidence
- Debug shows: Finger Count = 2

### 4. **What the Debug Info Shows**

- **Skin Ratio**: Percentage of skin-colored pixels detected
- **Finger Count**: Estimated number of extended fingers
- **Aspect Ratio**: Width/height ratio of hand shape
- **Compactness**: How compact the hand shape is
- **Hand Detected**: Whether a hand is present
- **Skin Pixels**: Total number of skin pixels found

### 5. **Tips for Better Detection**

- **Good Lighting**: Ensure your hand is well-lit
- **Anywhere on Screen**: Your hands can be detected anywhere in the camera view
- **Clean Background**: Avoid complex backgrounds with skin-colored objects
- **Hand Size**: Keep your hand at a reasonable distance (not too close/far)
- **Skin Tone**: Works best with natural skin tones
- **Multiple Hands**: The system can detect multiple hand regions simultaneously

### 6. **Expected Behavior**

- **No Hand**: No detection (skin ratio < 5%)
- **Fist**: Detects "A" or "yes" (finger count = 0)
- **Open Hand**: Detects "B", "C", or "thank you" (finger count = 4-5)
- **Pointing**: Detects "hello" or "no" (finger count = 1)
- **Peace Sign**: Detects "V" (finger count = 2)

### 7. **Troubleshooting**

**If detection isn't working:**
1. Check the debug info - is "Hand Detected" showing "Yes"?
2. Ensure skin ratio is above 2% (lower threshold for full-screen detection)
3. Try adjusting lighting or hand position
4. Make sure your hand is visible anywhere in the camera view
5. Check "Hand Regions" count - should be > 0 if hands are detected

**If wrong signs are detected:**
1. Check finger count in debug info
2. Adjust your hand shape to match the expected gesture
3. Try different hand positions

### 8. **Technical Details**

The system uses:
- **Skin Detection**: Multiple RGB and HSV criteria
- **Shape Analysis**: Bounding box and aspect ratio calculations
- **Finger Counting**: Region-based pixel distribution analysis
- **Gesture Classification**: Multi-feature decision tree

This is **real AI detection** - no more random words! 🎉 