package expo.modules.ocrengine

import androidx.core.content.FileProvider

// Its own class, so its manifest entry can't clash with another library's FileProvider. Its paths
// (res/xml/ocr_photo_paths.xml) are set in the manifest, where FileProvider.getUriForFile reads them.
class OcrPhotoFileProvider : FileProvider()
