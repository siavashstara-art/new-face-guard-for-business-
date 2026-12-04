package com.facecard.feature.salon

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.facecard.core.data.repository.CustomerRepository
import com.facecard.core.data.repository.ReturnSystemRepository
import com.facecard.core.model.Customer
import com.facecard.core.model.ReturnReminder
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class ReturnUiState(
    val overdueCustomers: List<Customer> = emptyList(),
    val reminders: List<ReturnReminder> = emptyList(),
    val defaultCycleDays: Int = 21,
    val isLoading: Boolean = false
)

@HiltViewModel
class CustomerReturnViewModel @Inject constructor(
    private val customerRepository: CustomerRepository,
    private val returnRepository: ReturnSystemRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(ReturnUiState(isLoading = true))
    val uiState: StateFlow<ReturnUiState> = _uiState.asStateFlow()

    init {
        loadData()
    }

    private fun loadData() {
        viewModelScope.launch {
            combine(
                customerRepository.getAllCustomers(),
                returnRepository.getAllReminders()
            ) { customers, reminders ->
                val overdue = customers.filter { it.isOverdueForReturn() }
                ReturnUiState(
                    overdueCustomers = overdue,
                    reminders = reminders,
                    isLoading = false
                )
            }.collect { state ->
                _uiState.value = state
            }
        }
    }

    fun recordFollowUp(reminderId: String, status: ReturnReminder.FollowUpStatus, notes: String) {
        viewModelScope.launch {
            returnRepository.recordFollowUpStatus(reminderId, status, notes)
        }
    }
}
