// Reads text in a photo with PaddleOCR's PP-OCRv5 mobile models on ncnn: the detection model finds
// text lines, then the recognition model reads each one. Shared by the Android (JNI) and later
// iOS wrappers; it never touches the network or the file system beyond loading the models.
#pragma once

#include <string>
#include <vector>

#include "net.h"

namespace ocrengine {

/** File names inside an OCR model folder, as the OCR pack installs them. */
extern const char* const DETECTION_PARAM_FILE;
extern const char* const DETECTION_WEIGHTS_FILE;
extern const char* const RECOGNITION_PARAM_FILE;
extern const char* const RECOGNITION_WEIGHTS_FILE;
extern const char* const CHARACTER_LIST_FILE;

struct RecognizedLine {
    /** The line's text, UTF-8. */
    std::string text;
    /** The recognition model's mean confidence over the line's characters, 0 to 1. */
    float confidence;
};

class OcrEngine {
public:
    /** Loads both models and the character list; false if any file is missing or invalid. */
    bool load(const std::string& modelDirectory, int threadCount);

    /** Reads every text line in an RGBA image, in reading order. */
    std::vector<RecognizedLine> recognize(const unsigned char* rgbaPixels, int width, int height,
                                          int rowStride) const;

private:
    ncnn::Net detector_;
    ncnn::Net recognizer_;
    /** The recognition model's characters; class k (from 1) is characters_[k - 1]. */
    std::vector<std::string> characters_;
};

}  // namespace ocrengine
