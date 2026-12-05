package expo.modules.ocrengine

import java.nio.ByteBuffer

// JNI entry points of libocrengine.so (src/main/cpp/ocr_engine_jni.cpp).

/** One line as the C++ engine returns it; the text is UTF-8 bytes (see ocr_engine_jni.cpp). */
internal class NativeLine(val textUtf8: ByteArray, val confidence: Float)

internal object OcrEngineNative {
  init {
    System.loadLibrary("ocrengine")
  }

  /** Loads the models in a folder; 0 if they can't be loaded. */
  external fun create(modelDirectory: String, threadCount: Int): Long

  external fun recognize(
    handle: Long,
    rgbaPixels: ByteBuffer,
    width: Int,
    height: Int,
    rowStride: Int,
  ): Array<NativeLine>

  external fun release(handle: Long)
}
