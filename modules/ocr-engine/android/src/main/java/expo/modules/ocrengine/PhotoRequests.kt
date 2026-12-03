package expo.modules.ocrengine

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.ext.SdkExtensions
import android.provider.MediaStore
import androidx.core.content.FileProvider
import java.io.File

// Gets a photo to read without any permission: the system photo picker (the document picker on
// phones without it) for a saved photo, or the phone's camera app for a new one. The camera app
// writes the photo into this app's cache through OcrPhotoFileProvider; it is deleted once read.

internal const val PICK_PHOTO_REQUEST_CODE = 7301
internal const val TAKE_PHOTO_REQUEST_CODE = 7302

private const val TAKEN_PHOTO_FOLDER = "ocr-photos"
private const val TAKEN_PHOTO_NAME = "camera.jpg"
private const val PHOTO_PROVIDER_AUTHORITY_SUFFIX = ".ocrengine.photos"
private const val IMAGE_TYPE = "image/*"
// The Android 11 and 12 extension level that added the system photo picker.
private const val PHOTO_PICKER_EXTENSION_LEVEL = 2

private fun isSystemPhotoPickerAvailable(): Boolean =
  Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU ||
    (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R &&
      SdkExtensions.getExtensionVersion(Build.VERSION_CODES.R) >= PHOTO_PICKER_EXTENSION_LEVEL)

internal fun pickPhotoIntent(): Intent =
  if (isSystemPhotoPickerAvailable()) {
    Intent(MediaStore.ACTION_PICK_IMAGES).setType(IMAGE_TYPE)
  } else {
    Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(IMAGE_TYPE)
  }

/** Where the camera app writes the photo; any earlier photo there is deleted first. */
internal fun freshTakenPhotoFile(context: Context): File {
  val folder = File(context.cacheDir, TAKEN_PHOTO_FOLDER).apply { mkdirs() }
  return File(folder, TAKEN_PHOTO_NAME).apply { delete() }
}

internal fun takePhotoIntent(context: Context, photoFile: File): Intent {
  val authority = context.packageName + PHOTO_PROVIDER_AUTHORITY_SUFFIX
  val photoUri = FileProvider.getUriForFile(context, authority, photoFile)
  return Intent(MediaStore.ACTION_IMAGE_CAPTURE)
    .putExtra(MediaStore.EXTRA_OUTPUT, photoUri)
    .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
}

/** The taken photo's URI, or null (and nothing left behind) when the user cancelled. */
internal fun takenPhotoUri(context: Context, isTaken: Boolean): String? {
  val photoFile = File(File(context.cacheDir, TAKEN_PHOTO_FOLDER), TAKEN_PHOTO_NAME)
  if (isTaken && photoFile.length() > 0) return Uri.fromFile(photoFile).toString()
  photoFile.delete()
  return null
}

internal fun deleteTakenPhotos(context: Context) {
  File(context.cacheDir, TAKEN_PHOTO_FOLDER).deleteRecursively()
}
