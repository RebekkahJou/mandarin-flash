// Turns the detection model's text-probability map into text-line boxes, following PaddleOCR's
// DB post-processing: threshold the map, take each connected region, fit its smallest rotated
// rectangle and grow it, since the model marks only the middle of each line.
#pragma once

#include <vector>

namespace ocrengine {

struct Point {
    float x;
    float y;
};

/**
 * A text line as a parallelogram: `origin` is the corner where reading starts, `along` runs the
 * length of the line in reading order and `across` runs its height, top to bottom.
 */
struct TextBox {
    Point origin;
    Point along;
    Point across;
    float score;
};

struct DetectionSettings {
    /** A map pixel counts as text above this probability. */
    float pixelThreshold;
    /** A region is kept when its mean probability reaches this. */
    float boxThreshold;
    /** How far a box grows: its area times this, divided by its perimeter, on each side. */
    float unclipRatio;
    /** Boxes thinner than this many map pixels are dropped as noise. */
    float minimumSide;
    /** At most this many regions are looked at, largest first. */
    int maxCandidates;
};

/**
 * Finds text boxes in a probability map of mapWidth × mapHeight, scaled to an image of
 * imageWidth × imageHeight, in reading order (top to bottom, then left to right).
 */
std::vector<TextBox> findTextBoxes(const float* probabilities, int mapWidth, int mapHeight,
                                   int imageWidth, int imageHeight,
                                   const DetectionSettings& settings);

}  // namespace ocrengine
