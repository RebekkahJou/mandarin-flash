package expo.modules.savefile

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri
import expo.modules.kotlin.activityresult.AppContextActivityResultContract
import expo.modules.kotlin.activityresult.AppContextActivityResultLauncher
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.Serializable

// Saves text to a file the user places with Android's own "Save as" screen (Downloads, Files,
// an SD card). No storage permission is needed: the app may only write the one file the user
// created there.

internal data class SaveFileRequest(val fileName: String, val mimeType: String) : Serializable

internal class CreateDocumentContract : AppContextActivityResultContract<SaveFileRequest, Uri?> {
  override fun createIntent(context: Context, input: SaveFileRequest): Intent =
    Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
      addCategory(Intent.CATEGORY_OPENABLE)
      type = input.mimeType
      putExtra(Intent.EXTRA_TITLE, input.fileName)
    }

  override fun parseResult(input: SaveFileRequest, resultCode: Int, intent: Intent?): Uri? =
    if (resultCode == Activity.RESULT_OK) intent?.data else null
}

class SaveFileModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SaveFile")

    lateinit var createDocumentLauncher: AppContextActivityResultLauncher<SaveFileRequest, Uri?>

    RegisterActivityContracts {
      createDocumentLauncher = registerForActivityResult(CreateDocumentContract())
    }

    // Resolves true once the file is written, false if the user backed out of the screen.
    AsyncFunction("saveTextFile") Coroutine { fileName: String, mimeType: String, text: String ->
      val uri = createDocumentLauncher.launch(SaveFileRequest(fileName, mimeType))
        ?: return@Coroutine false
      val contentResolver = requireNotNull(appContext.reactContext) { "No React context" }
        .contentResolver
      withContext(Dispatchers.IO) {
        // "wt" truncates, so replacing an existing file never leaves old rows at its end.
        val stream = requireNotNull(contentResolver.openOutputStream(uri, "wt")) {
          "Could not open the chosen file"
        }
        stream.use { it.write(text.toByteArray(Charsets.UTF_8)) }
      }
      true
    }
  }
}
