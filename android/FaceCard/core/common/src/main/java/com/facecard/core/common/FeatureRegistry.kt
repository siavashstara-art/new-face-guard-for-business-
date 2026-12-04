package com.facecard.core.common

import com.facecard.core.model.BusinessDomain

/**
 * Interface contract for pluggable business domains in the FaceCard multi-industry platform.
 * Allows independent domain modules (Salon & Beauty now; Bridal, Clinics, Decor in the future)
 * to register their features without leaking domain-specific business rules into Core.
 */
interface DomainFeaturePlugin {
    val domain: BusinessDomain
    val featureKey: String
    val isActivated: Boolean
    fun initialize()
    fun getNavRoute(): String
}

/**
 * Global singleton registry to manage registered and activated platform modules.
 */
object FeatureRegistry {
    private val registeredPlugins = mutableMapOf<String, DomainFeaturePlugin>()

    fun register(plugin: DomainFeaturePlugin) {
        registeredPlugins[plugin.featureKey] = plugin
        if (plugin.isActivated) {
            plugin.initialize()
        }
    }

    fun getActivePlugins(): List<DomainFeaturePlugin> {
        return registeredPlugins.values.filter { it.isActivated }
    }

    fun isDomainActive(domain: BusinessDomain): Boolean {
        return registeredPlugins.values.any { it.domain == domain && it.isActivated }
    }
}
