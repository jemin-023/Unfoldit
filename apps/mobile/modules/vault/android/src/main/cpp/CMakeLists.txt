cmake_minimum_required(VERSION 3.22.1)
project(no_accelerators C)
add_library(neuralnetworks SHARED no_accelerators.c)
target_link_options(neuralnetworks PRIVATE -Wl,-z,max-page-size=16384)
