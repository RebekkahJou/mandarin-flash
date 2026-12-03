#include "ocr_engine.h"

#include <algorithm>
#include <cmath>
#include <fstream>

#include "text_boxes.h"

namespace ocrengine {

const char* const DETECTION_PARAM_FILE = "detection.param";
const char* const DETECTION_WEIGHTS_FILE = "detection.bin";
const char* const RECOGNITION_PARAM_FILE = "recognition.param";
const char* const RECOGNITION_WEIGHTS_FILE = "recognition.bin";
const char* const CHARACTER_LIST_FILE = "characters.txt";

namespace {

// Values from the models' inference.yml (PP-OCRv5 mobile). Both models take BGR input, as
// PaddleOCR reads photos with OpenCV.
constexpr int DETECTION_LONG_SIDE = 960;
constexpr int DETECTION_SIZE_STEP = 32;
constexpr float DETECTION_MEAN[3] = {0.485f * 255, 0.456f * 255, 0.406f * 255};
constexpr float DETECTION_NORM[3] = {1 / (0.229f * 255), 1 / (0.224f * 255), 1 / (0.225f * 255)};
constexpr DetectionSettings DETECTION_SETTINGS = {0.3f, 0.6f, 1.5f, 3.0f, 1000};

constexpr int RECOGNITION_HEIGHT = 48;
// PaddleOCR pads short lines to this width and accepts lines up to the maximum.
constexpr int RECOGNITION_MIN_INPUT_WIDTH = 320;
constexpr int RECOGNITION_MAX_WIDTH = 3200;
constexpr float RECOGNITION_PIXEL_SCALE = 1 / 127.5f;
constexpr int CTC_BLANK_CLASS = 0;

constexpr const char* INPUT_BLOB = "in0";
constexpr const char* OUTPUT_BLOB = "out0";
constexpr int BGR_FROM_RGBA[3] = {2, 1, 0};
constexpr int RGBA_CHANNELS = 4;

int roundToStep(float size) {
    const int rounded = static_cast<int>(std::lround(size / DETECTION_SIZE_STEP));
    return std::max(DETECTION_SIZE_STEP, rounded * DETECTION_SIZE_STEP);
}

bool loadNet(ncnn::Net& net, const std::string& directory, const char* param,
             const char* weights, int threadCount) {
    net.opt.num_threads = threadCount;
    return net.load_param((directory + "/" + param).c_str()) == 0 &&
           net.load_model((directory + "/" + weights).c_str()) == 0;
}

std::vector<std::string> readCharacters(const std::string& path) {
    std::vector<std::string> characters;
    std::ifstream file(path, std::ios::binary);
    std::string line;
    while (std::getline(file, line)) {
        if (!line.empty() && line.back() == '\r') line.pop_back();
        characters.push_back(line);
    }
    // PaddleOCR's decoder adds the space character after the list.
    if (!characters.empty()) characters.emplace_back(" ");
    return characters;
}

/** Bilinear sample of one channel at a point, clamped to the image's edge. */
float sampleChannel(const unsigned char* pixels, int width, int height, int rowStride, float x,
                    float y, int channel) {
    x = std::min(std::max(x, 0.0f), static_cast<float>(width - 1));
    y = std::min(std::max(y, 0.0f), static_cast<float>(height - 1));
    const int left = static_cast<int>(x);
    const int top = static_cast<int>(y);
    const int right = std::min(left + 1, width - 1);
    const int bottom = std::min(top + 1, height - 1);
    const float dx = x - left;
    const float dy = y - top;
    auto at = [&](int px, int py) {
        return static_cast<float>(pixels[py * rowStride + px * RGBA_CHANNELS + channel]);
    };
    const float upper = at(left, top) * (1 - dx) + at(right, top) * dx;
    const float lower = at(left, bottom) * (1 - dx) + at(right, bottom) * dx;
    return upper * (1 - dy) + lower * dy;
}

/** Straightens one text box into the recognition model's input: BGR, scaled to -1..1. */
ncnn::Mat lineInput(const unsigned char* pixels, int width, int height, int rowStride,
                    const TextBox& box) {
    const float boxLength = std::hypot(box.along.x, box.along.y);
    const float boxHeight = std::max(1.0f, std::hypot(box.across.x, box.across.y));
    const int lineWidth = std::min(
        RECOGNITION_MAX_WIDTH,
        std::max(1, static_cast<int>(std::ceil(RECOGNITION_HEIGHT * boxLength / boxHeight))));
    ncnn::Mat input(std::max(lineWidth, RECOGNITION_MIN_INPUT_WIDTH), RECOGNITION_HEIGHT, 3);
    input.fill(0.0f);
    for (int channel = 0; channel < 3; channel++) {
        float* out = input.channel(channel);
        for (int row = 0; row < RECOGNITION_HEIGHT; row++) {
            const float across = (row + 0.5f) / RECOGNITION_HEIGHT;
            for (int column = 0; column < lineWidth; column++) {
                const float along = (column + 0.5f) / lineWidth;
                const float x = box.origin.x + box.along.x * along + box.across.x * across;
                const float y = box.origin.y + box.along.y * along + box.across.y * across;
                const float value = sampleChannel(pixels, width, height, rowStride, x, y,
                                                  BGR_FROM_RGBA[channel]);
                out[row * input.w + column] = value * RECOGNITION_PIXEL_SCALE - 1;
            }
        }
    }
    return input;
}

}  // namespace

bool OcrEngine::load(const std::string& modelDirectory, int threadCount) {
    characters_ = readCharacters(modelDirectory + "/" + CHARACTER_LIST_FILE);
    return !characters_.empty() &&
           loadNet(detector_, modelDirectory, DETECTION_PARAM_FILE, DETECTION_WEIGHTS_FILE,
                   threadCount) &&
           loadNet(recognizer_, modelDirectory, RECOGNITION_PARAM_FILE, RECOGNITION_WEIGHTS_FILE,
                   threadCount);
}

std::vector<RecognizedLine> OcrEngine::recognize(const unsigned char* rgbaPixels, int width,
                                                 int height, int rowStride) const {
    const float scale = static_cast<float>(DETECTION_LONG_SIDE) / std::max(width, height);
    const int mapWidth = roundToStep(width * scale);
    const int mapHeight = roundToStep(height * scale);
    ncnn::Mat detectionInput = ncnn::Mat::from_pixels_resize(
        rgbaPixels, ncnn::Mat::PIXEL_RGBA2BGR, width, height, rowStride, mapWidth, mapHeight);
    detectionInput.substract_mean_normalize(DETECTION_MEAN, DETECTION_NORM);
    ncnn::Mat probabilities;
    {
        ncnn::Extractor extractor = detector_.create_extractor();
        extractor.input(INPUT_BLOB, detectionInput);
        extractor.extract(OUTPUT_BLOB, probabilities);
    }
    if (probabilities.w != mapWidth || probabilities.h != mapHeight) return {};
    const std::vector<TextBox> boxes =
        findTextBoxes(static_cast<const float*>(probabilities.data), mapWidth, mapHeight, width,
                      height, DETECTION_SETTINGS);

    std::vector<RecognizedLine> lines;
    for (const TextBox& box : boxes) {
        ncnn::Extractor extractor = recognizer_.create_extractor();
        extractor.input(INPUT_BLOB, lineInput(rgbaPixels, width, height, rowStride, box));
        ncnn::Mat classScores;
        extractor.extract(OUTPUT_BLOB, classScores);

        RecognizedLine line{"", 0};
        float confidenceSum = 0;
        int characterCount = 0;
        int previousClass = CTC_BLANK_CLASS;
        for (int step = 0; step < classScores.h; step++) {
            const float* scores = classScores.row(step);
            const int best =
                static_cast<int>(std::max_element(scores, scores + classScores.w) - scores);
            const bool isNewCharacter = best != previousClass && best != CTC_BLANK_CLASS &&
                                        best <= static_cast<int>(characters_.size());
            previousClass = best;
            if (!isNewCharacter) continue;
            line.text += characters_[best - 1];
            confidenceSum += scores[best];
            characterCount++;
        }
        if (characterCount == 0) continue;
        line.confidence = confidenceSum / characterCount;
        lines.push_back(line);
    }
    return lines;
}

}  // namespace ocrengine
