# Release shrinking keeps these classes but drops their constructors, and WorkManager creates them by name.
# Found on the first signed build: the app crashed at start with "NoSuchMethodException: WorkDatabase_Impl.<init>".
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class * extends androidx.work.InputMerger { <init>(); }
-keep class * extends androidx.work.ListenableWorker { <init>(android.content.Context, androidx.work.WorkerParameters); }
