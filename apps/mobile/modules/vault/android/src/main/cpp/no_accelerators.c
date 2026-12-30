// Stands in for Android's libneuralnetworks.so inside this app. The text reader asks it, at start, which accelerators there are. The real library then
// asks a system service that an isolated process may not reach, and crashes on the refusal. This one says that there are none, so everything runs on the processor.
#include <stdint.h>
#define SHOWN __attribute__((visibility("default")))
SHOWN int64_t ANeuralNetworks_getRuntimeFeatureLevel(void) { return 27; }
SHOWN int ANeuralNetworks_getDeviceCount(uint32_t* count) { if (count) *count = 0; return 0; }
