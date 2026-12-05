# Builds libocrengine.so: the shared C++ OCR engine (../../../../cpp), its JNI bridge and ncnn,
# linked statically. NCNN_ROOT is the unpacked ncnn Android release (see ../../../build.gradle).
cmake_minimum_required(VERSION 3.22)
project(ocrengine CXX)

set(CMAKE_CXX_STANDARD 17)
set(SHARED_SOURCE_DIR ${CMAKE_CURRENT_SOURCE_DIR}/../../../../cpp)
set(ncnn_DIR ${NCNN_ROOT}/${ANDROID_ABI}/lib/cmake/ncnn)
find_package(ncnn REQUIRED)

add_library(ocrengine SHARED
    ${SHARED_SOURCE_DIR}/ocr_engine.cpp
    ${SHARED_SOURCE_DIR}/text_boxes.cpp
    ocr_engine_jni.cpp)
target_include_directories(ocrengine PRIVATE ${SHARED_SOURCE_DIR})
target_link_libraries(ocrengine ncnn)
# ncnn uses OpenMP for its threads; linking it in avoids shipping libomp.so.
target_link_options(ocrengine PRIVATE -fopenmp -static-openmp)
