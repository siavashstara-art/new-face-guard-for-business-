package com.facecard.salon

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import com.facecard.core.designsystem.theme.FaceCardTheme
import com.facecard.salon.navigation.FaceCardAppNavHost
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            FaceCardTheme(darkTheme = true, isRtl = true) {
                Surface(modifier = Modifier.fillMaxSize()) {
                    FaceCardAppNavHost()
                }
            }
        }
    }
}
