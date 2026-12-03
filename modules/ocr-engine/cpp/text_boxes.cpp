#include "text_boxes.h"

#include <algorithm>
#include <cmath>
#include <utility>

namespace ocrengine {
namespace {

// When the box is this much taller than wide it holds vertical text, as in PaddleOCR.
constexpr float VERTICAL_TEXT_RATIO = 1.5f;

/** One connected area of text pixels in the probability map. */
struct Region {
    /** Corners of each row's run of pixels; their convex hull is the region's hull. */
    std::vector<Point> outline;
    float probabilitySum = 0;
    int pixelCount = 0;
};

/** The smallest rotated rectangle around some points. */
struct RotatedRectangle {
    Point center;
    /** Unit vector along the first side; the second side is perpendicular to it. */
    Point axis;
    float firstSide;
    float secondSide;
};

Point add(Point a, Point b) { return {a.x + b.x, a.y + b.y}; }
Point subtract(Point a, Point b) { return {a.x - b.x, a.y - b.y}; }
Point scale(Point a, float factor) { return {a.x * factor, a.y * factor}; }
float dot(Point a, Point b) { return a.x * b.x + a.y * b.y; }
float cross(Point origin, Point a, Point b) {
    return (a.x - origin.x) * (b.y - origin.y) - (a.y - origin.y) * (b.x - origin.x);
}
float length(Point a) { return std::sqrt(dot(a, a)); }

void addRowRuns(const std::vector<int>& pixels, int mapWidth, Region& region) {
    int top = pixels.front() / mapWidth;
    int bottom = top;
    for (int pixel : pixels) {
        top = std::min(top, pixel / mapWidth);
        bottom = std::max(bottom, pixel / mapWidth);
    }
    std::vector<std::pair<int, int>> runs(bottom - top + 1, {mapWidth, -1});
    for (int pixel : pixels) {
        auto& run = runs[pixel / mapWidth - top];
        run.first = std::min(run.first, pixel % mapWidth);
        run.second = std::max(run.second, pixel % mapWidth);
    }
    for (int row = 0; row < static_cast<int>(runs.size()); row++) {
        if (runs[row].second < 0) continue;
        const float y = static_cast<float>(top + row);
        const float left = static_cast<float>(runs[row].first);
        const float right = static_cast<float>(runs[row].second + 1);
        region.outline.insert(region.outline.end(),
                              {{left, y}, {right, y}, {left, y + 1}, {right, y + 1}});
    }
}

Region fillRegion(const float* probabilities, int mapWidth, int mapHeight, float threshold,
                  int start, std::vector<bool>& isVisited) {
    Region region;
    std::vector<int> pixels;
    std::vector<int> pending{start};
    isVisited[start] = true;
    while (!pending.empty()) {
        const int pixel = pending.back();
        pending.pop_back();
        pixels.push_back(pixel);
        region.probabilitySum += probabilities[pixel];
        const int x = pixel % mapWidth;
        const int y = pixel / mapWidth;
        const int neighbours[4][2] = {{x - 1, y}, {x + 1, y}, {x, y - 1}, {x, y + 1}};
        for (const auto& neighbour : neighbours) {
            const int nx = neighbour[0];
            const int ny = neighbour[1];
            if (nx < 0 || ny < 0 || nx >= mapWidth || ny >= mapHeight) continue;
            const int next = ny * mapWidth + nx;
            if (isVisited[next] || probabilities[next] <= threshold) continue;
            isVisited[next] = true;
            pending.push_back(next);
        }
    }
    region.pixelCount = static_cast<int>(pixels.size());
    addRowRuns(pixels, mapWidth, region);
    return region;
}

std::vector<Region> findRegions(const float* probabilities, int mapWidth, int mapHeight,
                                float threshold) {
    std::vector<Region> regions;
    std::vector<bool> isVisited(static_cast<size_t>(mapWidth) * mapHeight, false);
    for (int pixel = 0; pixel < mapWidth * mapHeight; pixel++) {
        if (isVisited[pixel] || probabilities[pixel] <= threshold) continue;
        regions.push_back(
            fillRegion(probabilities, mapWidth, mapHeight, threshold, pixel, isVisited));
    }
    return regions;
}

std::vector<Point> convexHull(std::vector<Point> points) {
    std::sort(points.begin(), points.end(),
              [](Point a, Point b) { return a.x < b.x || (a.x == b.x && a.y < b.y); });
    std::vector<Point> hull(points.size() * 2);
    size_t count = 0;
    for (const Point& point : points) {
        while (count >= 2 && cross(hull[count - 2], hull[count - 1], point) <= 0) count--;
        hull[count++] = point;
    }
    const size_t lowerCount = count + 1;
    for (auto it = points.rbegin() + 1; it != points.rend(); ++it) {
        while (count >= lowerCount && cross(hull[count - 2], hull[count - 1], *it) <= 0) count--;
        hull[count++] = *it;
    }
    hull.resize(count - 1);
    return hull;
}

RotatedRectangle smallestRectangle(const std::vector<Point>& hull) {
    RotatedRectangle best{{0, 0}, {1, 0}, 0, 0};
    float bestArea = -1;
    for (size_t i = 0; i < hull.size(); i++) {
        const Point edge = subtract(hull[(i + 1) % hull.size()], hull[i]);
        const float edgeLength = length(edge);
        if (edgeLength == 0) continue;
        const Point axis = scale(edge, 1 / edgeLength);
        const Point normal{-axis.y, axis.x};
        float minAlong = dot(hull[0], axis), maxAlong = minAlong;
        float minAcross = dot(hull[0], normal), maxAcross = minAcross;
        for (const Point& point : hull) {
            minAlong = std::min(minAlong, dot(point, axis));
            maxAlong = std::max(maxAlong, dot(point, axis));
            minAcross = std::min(minAcross, dot(point, normal));
            maxAcross = std::max(maxAcross, dot(point, normal));
        }
        const float area = (maxAlong - minAlong) * (maxAcross - minAcross);
        if (bestArea >= 0 && area >= bestArea) continue;
        bestArea = area;
        const Point center = add(scale(axis, (minAlong + maxAlong) / 2),
                                 scale(normal, (minAcross + maxAcross) / 2));
        best = {center, axis, maxAlong - minAlong, maxAcross - minAcross};
    }
    return best;
}

/** Corners of the rectangle, scaled from map to image pixels. */
std::vector<Point> imageCorners(const RotatedRectangle& rectangle, float scaleX, float scaleY) {
    const Point first = scale(rectangle.axis, rectangle.firstSide / 2);
    const Point second = scale(Point{-rectangle.axis.y, rectangle.axis.x},
                               rectangle.secondSide / 2);
    std::vector<Point> corners = {
        subtract(subtract(rectangle.center, first), second),
        subtract(add(rectangle.center, first), second),
        add(add(rectangle.center, first), second),
        add(subtract(rectangle.center, first), second),
    };
    for (Point& corner : corners) corner = {corner.x * scaleX, corner.y * scaleY};
    return corners;
}

/** Orders corners as PaddleOCR does (the left pair, then the right pair) and picks the reading
 *  direction: left to right, or top to bottom for a tall box. */
TextBox orientBox(std::vector<Point> corners, float score) {
    std::sort(corners.begin(), corners.end(), [](Point a, Point b) { return a.x < b.x; });
    const bool isLeftTopFirst = corners[0].y <= corners[1].y;
    const Point topLeft = isLeftTopFirst ? corners[0] : corners[1];
    const Point bottomLeft = isLeftTopFirst ? corners[1] : corners[0];
    const bool isRightTopFirst = corners[2].y <= corners[3].y;
    const Point topRight = isRightTopFirst ? corners[2] : corners[3];
    const Point bottomRight = isRightTopFirst ? corners[3] : corners[2];
    const float width = length(subtract(topRight, topLeft));
    const float height = length(subtract(bottomLeft, topLeft));
    if (height >= width * VERTICAL_TEXT_RATIO) {
        return {topRight, subtract(bottomRight, topRight), subtract(topLeft, topRight), score};
    }
    return {topLeft, subtract(topRight, topLeft), subtract(bottomLeft, topLeft), score};
}

float topOf(const TextBox& box) {
    return std::min({box.origin.y, box.origin.y + box.along.y, box.origin.y + box.across.y});
}
float leftOf(const TextBox& box) {
    return std::min({box.origin.x, box.origin.x + box.along.x, box.origin.x + box.across.x});
}

/** Top to bottom; boxes on about the same line, left to right. */
void sortInReadingOrder(std::vector<TextBox>& boxes) {
    std::sort(boxes.begin(), boxes.end(), [](const TextBox& a, const TextBox& b) {
        return topOf(a) < topOf(b) || (topOf(a) == topOf(b) && leftOf(a) < leftOf(b));
    });
    for (size_t i = 1; i < boxes.size(); i++) {
        for (size_t j = i; j > 0; j--) {
            const float sameLineGap =
                std::min(length(boxes[j].across), length(boxes[j - 1].across)) / 2;
            const bool isSameLine = std::abs(topOf(boxes[j]) - topOf(boxes[j - 1])) < sameLineGap;
            if (!isSameLine || leftOf(boxes[j]) >= leftOf(boxes[j - 1])) break;
            std::swap(boxes[j], boxes[j - 1]);
        }
    }
}

}  // namespace

std::vector<TextBox> findTextBoxes(const float* probabilities, int mapWidth, int mapHeight,
                                   int imageWidth, int imageHeight,
                                   const DetectionSettings& settings) {
    std::vector<Region> regions =
        findRegions(probabilities, mapWidth, mapHeight, settings.pixelThreshold);
    std::sort(regions.begin(), regions.end(),
              [](const Region& a, const Region& b) { return a.pixelCount > b.pixelCount; });
    if (static_cast<int>(regions.size()) > settings.maxCandidates) {
        regions.resize(settings.maxCandidates);
    }
    const float scaleX = static_cast<float>(imageWidth) / mapWidth;
    const float scaleY = static_cast<float>(imageHeight) / mapHeight;
    std::vector<TextBox> boxes;
    for (const Region& region : regions) {
        const float score = region.probabilitySum / region.pixelCount;
        if (score < settings.boxThreshold) continue;
        RotatedRectangle rectangle = smallestRectangle(convexHull(region.outline));
        if (std::min(rectangle.firstSide, rectangle.secondSide) < settings.minimumSide) continue;
        const float area = rectangle.firstSide * rectangle.secondSide;
        const float perimeter = 2 * (rectangle.firstSide + rectangle.secondSide);
        const float growth = area * settings.unclipRatio / perimeter;
        rectangle.firstSide += 2 * growth;
        rectangle.secondSide += 2 * growth;
        boxes.push_back(orientBox(imageCorners(rectangle, scaleX, scaleY), score));
    }
    sortInReadingOrder(boxes);
    return boxes;
}

}  // namespace ocrengine
