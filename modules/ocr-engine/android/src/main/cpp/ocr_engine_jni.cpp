// JNI bridge between OcrEngineNative.kt and the shared C++ OcrEngine.
#include <jni.h>

#include <string>

#include "ocr_engine.h"

namespace {

constexpr const char* NATIVE_LINE_CLASS = "expo/modules/ocrengine/NativeLine";
constexpr const char* NATIVE_LINE_CONSTRUCTOR = "([BF)V";

std::string toString(JNIEnv* env, jstring value) {
    const char* chars = env->GetStringUTFChars(value, nullptr);
    std::string result(chars);
    env->ReleaseStringUTFChars(value, chars);
    return result;
}

// Text goes back as UTF-8 bytes: JNI's own strings use modified UTF-8, which garbles characters
// outside the Basic Multilingual Plane (rare CJK characters).
jbyteArray toUtf8Bytes(JNIEnv* env, const std::string& text) {
    jbyteArray bytes = env->NewByteArray(static_cast<jsize>(text.size()));
    env->SetByteArrayRegion(bytes, 0, static_cast<jsize>(text.size()),
                            reinterpret_cast<const jbyte*>(text.data()));
    return bytes;
}

}  // namespace

extern "C" JNIEXPORT jlong JNICALL Java_expo_modules_ocrengine_OcrEngineNative_create(
    JNIEnv* env, jobject, jstring modelDirectory, jint threadCount) {
    auto* engine = new ocrengine::OcrEngine();
    if (!engine->load(toString(env, modelDirectory), threadCount)) {
        delete engine;
        return 0;
    }
    return reinterpret_cast<jlong>(engine);
}

extern "C" JNIEXPORT jobjectArray JNICALL Java_expo_modules_ocrengine_OcrEngineNative_recognize(
    JNIEnv* env, jobject, jlong handle, jobject rgbaPixels, jint width, jint height,
    jint rowStride) {
    const auto* engine = reinterpret_cast<const ocrengine::OcrEngine*>(handle);
    const auto* pixels = static_cast<const unsigned char*>(env->GetDirectBufferAddress(rgbaPixels));
    jclass lineClass = env->FindClass(NATIVE_LINE_CLASS);
    jmethodID constructor = env->GetMethodID(lineClass, "<init>", NATIVE_LINE_CONSTRUCTOR);
    const std::vector<ocrengine::RecognizedLine> lines =
        engine->recognize(pixels, width, height, rowStride);
    jobjectArray result = env->NewObjectArray(static_cast<jsize>(lines.size()), lineClass, nullptr);
    for (size_t i = 0; i < lines.size(); i++) {
        jbyteArray text = toUtf8Bytes(env, lines[i].text);
        jobject line = env->NewObject(lineClass, constructor, text, lines[i].confidence);
        env->SetObjectArrayElement(result, static_cast<jsize>(i), line);
        env->DeleteLocalRef(line);
        env->DeleteLocalRef(text);
    }
    return result;
}

extern "C" JNIEXPORT void JNICALL Java_expo_modules_ocrengine_OcrEngineNative_release(
    JNIEnv*, jobject, jlong handle) {
    delete reinterpret_cast<ocrengine::OcrEngine*>(handle);
}
