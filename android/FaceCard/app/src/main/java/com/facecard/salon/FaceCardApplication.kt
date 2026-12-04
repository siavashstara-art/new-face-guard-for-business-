package com.facecard.salon

import android.app.Application
import dagger.hilt.android.HiltAndroidApp

/**
 * Main application class for FaceCard.
 * Prepares Hilt dependency injection graph and initializes Core module configurations.
 */
@HiltAndroidApp
class FaceCardApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        // Core initialization: lightweight, safe for low-memory Android 11 devices
    }
}
