# libocrengine.so creates NativeLine objects by class name and constructor signature, and calls
# OcrEngineNative's methods by name. Without these rules R8 renames them in release builds.
-keep class expo.modules.ocrengine.NativeLine { <init>(byte[], float); }
-keep class expo.modules.ocrengine.OcrEngineNative { native <methods>; }
