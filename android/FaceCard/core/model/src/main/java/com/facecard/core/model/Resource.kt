package com.facecard.core.model

/**
 * Standard Result wrapper for Clean Architecture repositories.
 */
sealed interface Resource<out T> {
    data class Success<T>(val data: T) : Resource<T>
    data class Error(val exception: Throwable, val message: String = exception.localizedMessage ?: "Unknown error") : Resource<Nothing>
    data object Loading : Resource<Nothing>
}
