package com.facecard.core.model

/**
 * Feature activation configuration for PerfectCapabilities.
 * Allows independent toggling without affecting core salon workflows.
 */
data class PerfectModuleConfig(
    val isSkinAnalysisEnabled: Boolean = true,
    val isHairColorSimulatorEnabled: Boolean = true,
    val isFaceShapeAdvisorEnabled: Boolean = true,
    val isVirtualMakeupEnabled: Boolean = false,
    val preferOnDeviceProcessing: Boolean = true
)

/**
 * Skin health and analysis diagnostics.
 */
data class SkinAnalysisResult(
    val id: String,
    val customerId: String,
    val overallHealthScore: Int, // 0 - 100
    val hydrationScore: Int,
    val rednessScore: Int,
    val textureScore: Int,
    val skinType: String, // Dry, Oily, Normal, Combination
    val recommendedServices: List<String>,
    val timestamp: Long = System.currentTimeMillis()
)

/**
 * Virtual hair color preview shade.
 */
data class HairColorPreset(
    val id: String,
    val nameEn: String,
    val nameFa: String,
    val hexColor: String,
    val salonFormulaCode: String,
    val brandRecommendation: String = "Wella Koleston / Igora Royal"
)
