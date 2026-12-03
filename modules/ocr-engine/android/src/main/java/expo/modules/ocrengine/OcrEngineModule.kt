package expo.modules.ocrengine

import android.content.ContentResolver
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.nio.ByteBuffer

// Reads text in a photo on the phone with the OCR pack's models. The photo is read through the
// content resolver (the system photo picker's URI), scaled down, turned upright and passed to the
// C++ engine; nothing is saved or sent anywhere.

// Photos are decoded at about this long side: enough detail for small sign text, while a
// 12-megapixel photo still takes only about 16 MB in memory.
private const val MAX_DECODED_SIDE = 2048
private const val OCR_THREAD_COUNT = 4

class OcrEngineModule : Module() {
  private val engineLock = Any()
  private var engineHandle = 0L
  private var engineDirectory: String? = null

  override fun definition() = ModuleDefinition {
    Name("OcrEngine")

    // Resolves with each line's text and confidence (0 to 1), in reading order.
    AsyncFunction("recognizeText") Coroutine { imageUri: String, modelDirectory: String ->
      val contentResolver = requireNotNull(appContext.reactContext) { "No React context" }
        .contentResolver
      withContext(Dispatchers.Default) {
        val bitmap = decodeUpright(contentResolver, Uri.parse(imageUri))
        val pixels = ByteBuffer.allocateDirect(bitmap.byteCount)
        bitmap.copyPixelsToBuffer(pixels)
        val lines = synchronized(engineLock) {
          OcrEngineNative.recognize(
            engineFor(modelDirectory), pixels, bitmap.width, bitmap.height, bitmap.rowBytes,
          )
        }
        bitmap.recycle()
        lines.map { line ->
          mapOf("text" to String(line.textUtf8, Charsets.UTF_8), "confidence" to line.confidence)
        }
      }
    }

    OnDestroy {
      synchronized(engineLock) { releaseEngine() }
    }
  }

  private fun engineFor(modelDirectory: String): Long {
    if (engineHandle != 0L && engineDirectory == modelDirectory) return engineHandle
    releaseEngine()
    engineHandle = OcrEngineNative.create(modelDirectory, OCR_THREAD_COUNT)
    check(engineHandle != 0L) { "The OCR models could not be loaded" }
    engineDirectory = modelDirectory
    return engineHandle
  }

  private fun releaseEngine() {
    if (engineHandle != 0L) OcrEngineNative.release(engineHandle)
    engineHandle = 0L
    engineDirectory = null
  }
}

private fun decodeUpright(contentResolver: ContentResolver, uri: Uri): Bitmap {
  val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
  contentResolver.openInputStream(uri).use { BitmapFactory.decodeStream(it, null, bounds) }
  check(bounds.outWidth > 0 && bounds.outHeight > 0) { "The photo could not be read" }
  var sampleSize = 1
  while (maxOf(bounds.outWidth, bounds.outHeight) / sampleSize > MAX_DECODED_SIDE) {
    sampleSize *= 2
  }
  val options = BitmapFactory.Options().apply {
    inSampleSize = sampleSize
    inPreferredConfig = Bitmap.Config.ARGB_8888
  }
  val decoded = contentResolver.openInputStream(uri).use {
    BitmapFactory.decodeStream(it, null, options)
  }
  val bitmap = checkNotNull(decoded) { "The photo could not be read" }
  val orientation = contentResolver.openInputStream(uri).use { stream ->
    if (stream == null) ExifInterface.ORIENTATION_NORMAL
    else ExifInterface(stream).getAttributeInt(
      ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL,
    )
  }
  return rotatedUpright(bitmap, orientation)
}

private fun rotatedUpright(bitmap: Bitmap, orientation: Int): Bitmap {
  val matrix = Matrix()
  when (orientation) {
    ExifInterface.ORIENTATION_ROTATE_90 -> matrix.postRotate(90f)
    ExifInterface.ORIENTATION_ROTATE_180 -> matrix.postRotate(180f)
    ExifInterface.ORIENTATION_ROTATE_270 -> matrix.postRotate(270f)
    ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.postScale(-1f, 1f)
    ExifInterface.ORIENTATION_FLIP_VERTICAL -> matrix.postScale(1f, -1f)
    ExifInterface.ORIENTATION_TRANSPOSE -> { matrix.postRotate(90f); matrix.postScale(-1f, 1f) }
    ExifInterface.ORIENTATION_TRANSVERSE -> { matrix.postRotate(270f); matrix.postScale(-1f, 1f) }
    else -> return bitmap
  }
  val upright = Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
  if (upright !== bitmap) bitmap.recycle()
  return upright
}
